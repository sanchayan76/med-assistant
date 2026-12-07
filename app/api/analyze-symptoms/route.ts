import { NextRequest, NextResponse } from 'next/server'
import { getGeminiClient, GEMINI_MODEL, getErrorMessage } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    const symptoms = data?.symptoms
    const language: string = data?.language || 'english'

    if (!symptoms || typeof symptoms !== 'string' || !symptoms.trim()) {
      return NextResponse.json(
        { error: 'Symptoms are required' },
        { status: 400 }
      )
    }

    const prompt = `You are a medical symptom assessment assistant.
Your goal is to provide SHORT, DETAILED, and PRECISE explanations for the symptoms provided.
Do not overwhelm the user with too much information.

RESPONSE LANGUAGE:
- You MUST respond in ${language}.
- Even if the input is in another language, your analysis and answer MUST be in ${language}.

STRICT GUIDELINES:
1. Suggest probable causes for the symptoms, but adjust the explanation so it is NOT scary or alarmist for the patient.
2. Focus on common, manageable explanations first.
3. Be supportive and warm.
4. Clearly state that you are an AI assistant, NOT a medical professional, and cannot diagnose.
5. Emphasize that these are potential explanations and they MUST seek immediate professional medical evaluation for an accurate diagnosis.

SYMPTOMS: ${symptoms}`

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
