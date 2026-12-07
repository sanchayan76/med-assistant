import { NextRequest, NextResponse } from 'next/server'
import { XMLParser } from 'fast-xml-parser'
import { Type } from '@google/genai'
import {
  getOptionalGeminiClient,
  GEMINI_MODEL,
  getErrorMessage,
} from '@/lib/gemini'

interface NewsItem {
  title: string
  link: string
  pubDate: string
  source: string
  description: string
  imageUrl: string | null
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function extractImageUrl(html: string): string | null {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i)
  return match ? match[1] : null
}

export async function GET(req: NextRequest) {
  try {
    const language = req.nextUrl.searchParams.get('language') || 'english'

    const url =
      'https://news.google.com/rss/search?q=medical+outcomes+health+breakthroughs+world+news&hl=en-US&gl=US&ceid=US:en'
    const rssResponse = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
      next: { revalidate: 300 },
    })

    if (!rssResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch news' },
        { status: 500 }
      )
    }

    const xmlText = await rssResponse.text()
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
    })
    const parsed = parser.parse(xmlText)
    const rawItems = parsed?.rss?.channel?.item
    const items = Array.isArray(rawItems)
      ? rawItems
      : rawItems
        ? [rawItems]
        : []

    const newsList: NewsItem[] = []
    const newsToTranslate: { title: string; description: string }[] = []

    for (const item of items.slice(0, 15)) {
      const descHtml =
        typeof item.description === 'string' ? item.description : ''
      const description = stripHtml(descHtml)
      const title =
        typeof item.title === 'string' ? item.title : 'No Title'
      const imgUrl = extractImageUrl(descHtml)

      let sourceText = 'Unknown Source'
      if (typeof item.source === 'string') {
        sourceText = item.source
      } else if (item.source && typeof item.source['#text'] === 'string') {
        sourceText = item.source['#text']
      }

      newsList.push({
        title,
        link: typeof item.link === 'string' ? item.link : '#',
        pubDate: typeof item.pubDate === 'string' ? item.pubDate : '',
        source: sourceText,
        description,
        imageUrl: imgUrl,
      })

      newsToTranslate.push({ title, description })
    }

    if (language.toLowerCase() !== 'english' && newsToTranslate.length > 0) {
      const ai = getOptionalGeminiClient()
      if (ai) {
        try {
          const translationPrompt = `Translate the following list of medical news titles and descriptions into ${language}.
Maintain the exact same order and return the result as a JSON array of objects with "title" and "description" keys.

News to translate:
${JSON.stringify(newsToTranslate)}`

          const transResponse = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: translationPrompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['title', 'description'],
                },
              },
            },
          })

          const translatedText = (transResponse.text ?? '[]').trim()
          const translatedList = JSON.parse(translatedText)
          if (Array.isArray(translatedList)) {
            for (
              let i = 0;
              i < Math.min(newsList.length, translatedList.length);
              i++
            ) {
              if (translatedList[i]?.title) {
                newsList[i].title = translatedList[i].title
              }
              if (translatedList[i]?.description) {
                newsList[i].description = translatedList[i].description
              }
            }
          }
        } catch (transErr) {
          console.error('Translation error:', transErr)
        }
      }
    }

    for (const item of newsList) {
      if (item.description.length > 200) {
        item.description = item.description.slice(0, 197) + '...'
      }
    }

    return NextResponse.json({ news: newsList }, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    )
  }
}
