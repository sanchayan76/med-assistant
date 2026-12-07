import { NextRequest, NextResponse } from 'next/server'
import { getGeminiClient, GEMINI_MODEL, getErrorMessage } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const text = formData.get('text')
    const file = formData.get('file')
    const language = (formData.get('language') as string) || 'english'

    const ai = getGeminiClient()

    if (file && file instanceof File && file.size > 0) {
      const isPdf =
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf')

      if (!isPdf) {
        return NextResponse.json(
          { error: 'File type not allowed. Please upload a PDF file.' },
          { status: 400 }
        )
      }

      const arrayBuffer = await file.arrayBuffer()
      const base64 = Buffer.from(arrayBuffer).toString('base64')

      const prompt = `You are a prescription decoder assistant. Extract the medication names, dosages, and instructions from the attached prescription PDF document. Explain what each medication is commonly used for in simple terms.

RESPONSE LANGUAGE:
- You MUST respond in ${language}.
- Even if the input is in another language, your analysis and answer MUST be in ${language}.`

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: base64,
              },
            },
            { text: prompt },
          ],
        },
      })

      return NextResponse.json(
        { response: (response.text ?? '').trim() },
        { status: 200 }
      )
    }

    if (text && typeof text === 'string' && text.trim()) {
      const prompt = `You are a prescription decoder assistant. Extract the medication names, dosages, and instructions from the following prescription text. Explain what each medication is commonly used for in simple terms.

RESPONSE LANGUAGE:
- You MUST respond in ${language}.
- Even if the input is in another language, your analysis and answer MUST be in ${language}.

PRESCRIPTION TEXT: ${text}`

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
      })

      return NextResponse.json(
        { response: (response.text ?? '').trim() },
        { status: 200 }
      )
    }

    return NextResponse.json(
      { error: 'Either prescription text or PDF file is required' },
      { status: 400 }
    )
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    )
  }
}
