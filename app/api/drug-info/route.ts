import { NextRequest, NextResponse } from 'next/server'
import { Type } from '@google/genai'
import { getGeminiClient, GEMINI_MODEL, getErrorMessage } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    const drugName = data?.drug
    const language: string = data?.language || 'english'

    if (!drugName || typeof drugName !== 'string' || !drugName.trim()) {
      return NextResponse.json(
        { error: 'Drug name is required' },
        { status: 400 }
      )
    }

    const prompt = `First, verify if '${drugName}' is a recognized medicine, pharmaceutical drug, or therapeutic substance.

If it is NOT a recognized medicine or drug (e.g., if it's a random object, material, or non-medical substance), set "is_valid" to false and set "error_message" to "Not a known drug or medicine." (translated into ${language}).

If it IS a recognized medicine or drug, set "is_valid" to true and provide detailed information:
- name: The name of the drug/medicine
- classification: e.g., Analgesic, Antibiotic, Beta-blocker, etc.
- risk_score: numeric score 0-100 representing side effect severity or toxicity risk
- description: A brief overview of what it is
- uses: List of primary medical uses
- mechanism: How it works in the body
- side_effects: List of common side effects
- precautions: List of precautions and warnings
- interactions: Common drug or food interactions
- dosage: General dosage information (with a disclaimer to consult a doctor)

STRICT RESPONSE LANGUAGE:
- All text fields in the JSON response MUST be written in ${language}.
- Keep the tone professional, concise, and non-alarmist.`

    const ai = getGeminiClient()
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            is_valid: { type: Type.BOOLEAN },
            error_message: { type: Type.STRING },
            name: { type: Type.STRING },
            classification: { type: Type.STRING },
            risk_score: { type: Type.NUMBER },
            description: { type: Type.STRING },
            uses: { type: Type.ARRAY, items: { type: Type.STRING } },
            mechanism: { type: Type.STRING },
            side_effects: { type: Type.ARRAY, items: { type: Type.STRING } },
            precautions: { type: Type.ARRAY, items: { type: Type.STRING } },
            interactions: { type: Type.ARRAY, items: { type: Type.STRING } },
            dosage: { type: Type.STRING },
          },
          required: ['is_valid'],
        },
      },
    })

    const text = (response.text ?? '{}').trim()
    const parsed = JSON.parse(text)
    if (parsed.is_valid) {
      parsed.uses = Array.isArray(parsed.uses) ? parsed.uses : []
      parsed.side_effects = Array.isArray(parsed.side_effects) ? parsed.side_effects : []
      parsed.precautions = Array.isArray(parsed.precautions) ? parsed.precautions : []
      parsed.interactions = Array.isArray(parsed.interactions) ? parsed.interactions : []
    }

    return NextResponse.json(parsed, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    )
  }
}
