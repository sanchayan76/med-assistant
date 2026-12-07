import { NextRequest, NextResponse } from 'next/server'
import { Type } from '@google/genai'
import { getGeminiClient, GEMINI_MODEL, getErrorMessage } from '@/lib/gemini'

interface TherapyMessage {
  role?: string
  content?: string
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    const history: TherapyMessage[] = Array.isArray(data?.history)
      ? data.history
      : []
    const language: string = data?.language || 'english'

    if (history.length === 0) {
      return NextResponse.json(
        { error: 'Conversation history is required' },
        { status: 400 }
      )
    }

    const formattedHistory = history
      .map((msg) => {
        const role = msg.role === 'assistant' ? 'Friend' : 'User'
        return `${role}: ${msg.content ?? ''}`
      })
      .join('\n')

    const prompt = `Based on the following chat history with your best friend, generate a caring Session Summary.
Include:
1. "summary": A brief, warm overview of how the user is doing (the "overall vibe").
2. "mood_data": An array of 5 objects representing mood intensity (0-100) across different parts of the chat (e.g., Start, Early, Mid, Late, End).
3. "key_points": A list of the main things talked about.
4. "concerns": Any things that might be bothering them or need watching.
5. "recommendations": Small, supportive steps for them to feel better.

RESPONSE LANGUAGE: ${language} (translate all text values to this language).

HISTORY:
${formattedHistory}`

    const ai = getGeminiClient()
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            mood_data: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  part: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                },
                required: ['part', 'score'],
              },
            },
            key_points: { type: Type.ARRAY, items: { type: Type.STRING } },
            concerns: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'summary',
            'mood_data',
            'key_points',
            'concerns',
            'recommendations',
          ],
        },
      },
    })

    const text = (response.text ?? '{}').trim()
    const report = JSON.parse(text)
    report.mood_data = Array.isArray(report.mood_data) ? report.mood_data : []
    report.key_points = Array.isArray(report.key_points) ? report.key_points : []
    report.concerns = Array.isArray(report.concerns) ? report.concerns : []
    report.recommendations = Array.isArray(report.recommendations)
      ? report.recommendations
      : []

    return NextResponse.json(report, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    )
  }
}
