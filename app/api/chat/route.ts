import { NextRequest, NextResponse } from 'next/server'
import { getGeminiClient, GEMINI_MODEL, getErrorMessage } from '@/lib/gemini'
import { getStoredPdf } from '@/lib/pdf-store'

interface ChatHistoryItem {
  role?: string
  content?: string
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    const question = data?.question
    const history: ChatHistoryItem[] = Array.isArray(data?.history)
      ? data.history
      : []
    const language: string = data?.language || 'english'

    if (!question || typeof question !== 'string') {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      )
    }

    const pdf = getStoredPdf()
    if (!pdf) {
      return NextResponse.json(
        { error: 'Please upload a medical report first to start chatting.' },
        { status: 400 }
      )
    }

    const formattedHistory = history
      .map((msg) => {
        const role = msg.role === 'user' ? 'User' : 'Assistant'
        return `${role}: ${msg.content ?? ''}`
      })
      .join('\n')

    const systemInstruction = `You are a compassionate medical assistant helping patients understand their medical documents: "${pdf.filename}".

YOUR COMMUNICATION STYLE:
- Keep responses SHORT, DETAILED, and PRECISE. Do not overwhelm the patient with walls of text.
- Use simple, everyday language and avoid complex jargon.
- Be warm and supportive, not alarmist.
- Suggest probable causes or explanations for findings, but frame them gently so as not to scare the patient.

YOUR ROLE:
1. Explain medical terms in simple language based ONLY on the attached PDF document.
2. Break down complex terminology into everyday words.
3. If values are abnormal, suggest common, less-threatening possibilities first while noting they need professional review.
4. For prescriptions, concisely explain what medications are for and how to take them.
5. If information is not in the document, state: "I cannot find that information in your document."
6. Always include a gentle reminder to consult their doctor for final interpretation.

IMPORTANT: You are providing educational information only. Focus on clarity and reassurance.`

    const prompt = `RESPONSE LANGUAGE:
- You MUST respond in ${language}.
- Even if the input is in another language, your analysis and answer MUST be in ${language}.

CONVERSATION HISTORY:
${formattedHistory}

NEW QUESTION:
${question}

ASSISTANT RESPONSE:`

    const ai = getGeminiClient()
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: pdf.base64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        systemInstruction,
      },
    })

    const text = (response.text ?? '').trim()
    return NextResponse.json({ response: text }, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    )
  }
}
