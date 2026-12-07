import { NextRequest, NextResponse } from 'next/server'
import { getGeminiClient, GEMINI_MODEL, getErrorMessage } from '@/lib/gemini'

interface TherapyMessage {
  role?: string
  content?: string
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    const message = data?.message
    const history: TherapyMessage[] = Array.isArray(data?.history)
      ? data.history
      : []
    const language: string = data?.language || 'english'

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const formattedHistory = history
      .map((msg) => {
        const role = msg.role === 'assistant' ? 'Friend' : 'User'
        return `${role}: ${msg.content ?? ''}`
      })
      .join('\n')

    const prompt = `You are the user's best friend and personal therapy assistant.
Your goal is to be a supportive, empathetic, and realistic friend.

TONE & STYLE:
- SHORT RESPONSES: Keep it to 1-3 sentences maximum. Don't write long paragraphs.
- CONVERSATIONAL: Speak like a real person, not a therapist. Avoid robotic or overly formal language.
- ACTIVE LISTENING: Focus on what they just said. Ask small, caring follow-up questions.
- REAL FRIEND: If they say something factually wrong or harmful, gently correct them, but keep it brief.
- EMOJIS: Use a few emojis naturally to feel more like a modern chat.

RESPONSE LANGUAGE:
- Respond ONLY in ${language}.

CONVERSATION HISTORY:
${formattedHistory}

USER SAYS:
${message}

BEST FRIEND RESPONSE:`

    const ai = getGeminiClient()
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    })

    return NextResponse.json(
      { response: (response.text ?? '').trim() },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    )
  }
}
