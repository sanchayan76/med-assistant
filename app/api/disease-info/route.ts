import { NextRequest, NextResponse } from 'next/server'
import { Type } from '@google/genai'
import { getGeminiClient, GEMINI_MODEL, getErrorMessage } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    const diseaseName = data?.disease
    const language: string = data?.language || 'english'

    if (!diseaseName || typeof diseaseName !== 'string' || !diseaseName.trim()) {
      return NextResponse.json(
        { error: 'Disease name is required' },
        { status: 400 }
      )
    }

    const prompt = `First, verify if '${diseaseName}' is a recognized medical disease, condition, or health-related ailment.

If it is NOT a recognized medical disease or condition (e.g., if it's a random object, building material, or non-medical term), set "is_valid" to false and set "error_message" to "Not a known disease or medical condition." (translated into ${language}).

If it IS a recognized disease, set "is_valid" to true and provide detailed information:
- name: The name of the disease
- classification: e.g., Infectious, Chronic, Genetic, etc.
- risk_score: numeric score 0-100 representing general severity/health risk
- description: A brief, clear overview
- causes: List of primary causes
- symptoms: List of common symptoms
- treatments: List of common treatments or cures
- risk_factors: List of risk factors
- prevention: List of prevention methods
- outlook: General prognosis or outlook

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
            causes: { type: Type.ARRAY, items: { type: Type.STRING } },
            symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
            treatments: { type: Type.ARRAY, items: { type: Type.STRING } },
            risk_factors: { type: Type.ARRAY, items: { type: Type.STRING } },
            prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
            outlook: { type: Type.STRING },
          },
          required: ['is_valid'],
        },
      },
    })

    const text = (response.text ?? '{}').trim()
    const parsed = JSON.parse(text)
    if (parsed.is_valid) {
      parsed.causes = Array.isArray(parsed.causes) ? parsed.causes : []
      parsed.symptoms = Array.isArray(parsed.symptoms) ? parsed.symptoms : []
      parsed.treatments = Array.isArray(parsed.treatments) ? parsed.treatments : []
      parsed.risk_factors = Array.isArray(parsed.risk_factors) ? parsed.risk_factors : []
      parsed.prevention = Array.isArray(parsed.prevention) ? parsed.prevention : []
    }

    return NextResponse.json(parsed, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    )
  }
}
