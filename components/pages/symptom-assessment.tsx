'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Stethoscope, Loader2, ArrowRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

export function SymptomAssessment() {
  const { language } = useLanguage()
  const [symptoms, setSymptoms] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!symptoms.trim()) return

    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/analyze-symptoms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: symptoms,
          language: language,
        }),
      })

      const data = await response.json()
      if (response.ok) {
        setResult(data.response)
      } else {
        setError(data.error || 'Analysis failed')
      }
    } catch (error) {
      console.error('Error analyzing symptoms:', error)
      setError('Error connecting to backend')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Header */}
      <div className="border-b border-[#1A1A14]/40 pb-6">
        <div className="flex items-center gap-3 font-editorial text-xs uppercase tracking-[0.2em] text-[#7C786B] mb-3">
          <Stethoscope className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
          <span>Clinical Inquiry · Folio I</span>
        </div>
        <h1
          className="font-display text-[#1A1A14] leading-tight text-balance"
          style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.5rem)' }}
        >
          Symptom Assessment
        </h1>
        <p className="mt-2 font-display italic uppercase text-sm tracking-[0.16em] text-[#7C786B]">
          Describe your symptoms and get AI-powered health insights
        </p>
      </div>

      {/* Input Panel */}
      <Card className="p-6 md:p-8">
        <label className="mb-3 block font-editorial text-xs uppercase tracking-[0.18em] text-[#7C786B]">
          Describe Your Symptoms
        </label>
        <textarea
          value={symptoms}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setSymptoms(e.target.value)
          }
          placeholder="E.g., I have a headache and mild fever for 2 days, along with body aches..."
          className="mb-6 w-full rounded-none border-0 border-b border-[#1A1A14]/60 bg-transparent px-1 py-3 font-editorial text-base text-[#1A1A14] placeholder:text-[#7C786B] focus:border-[#1A1A14] focus:outline-none"
          rows={7}
          disabled={loading}
        />

        <Button
          onClick={handleAnalyze}
          disabled={!symptoms.trim() || loading}
          className="w-full h-12 gap-3"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <span>Analyze Symptoms</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </Card>

      {/* Error Panel */}
      {error && (
        <Card className="bg-[#E4E0C8] p-5 text-sm font-editorial text-[#1A1A14]">
          <span className="font-display italic uppercase tracking-[0.14em] text-[#938B66] mr-2">
            Notice:
          </span>
          {error}
        </Card>
      )}

      {/* Result Panel */}
      {result && (
        <Card className="bg-[#E4E0C8] p-6 md:p-8">
          <p className="font-editorial text-[11px] uppercase tracking-[0.2em] text-[#7C786B] mb-2">
            Observation Record
          </p>
          <h2 className="mb-6 pb-4 border-b border-[#1A1A14]/30 font-display text-2xl text-[#1A1A14]">
            Analysis Results
          </h2>
          <div className="space-y-4 font-editorial text-base leading-[1.8] text-[#1A1A14]">
            {result.split('\n\n').map((paragraph, idx) => (
              <div key={idx} className="whitespace-pre-wrap">
                {paragraph}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Info Panel */}
      <div className="border-t border-[#1A1A14]/40 pt-6">
        <h3 className="mb-2 font-display italic text-sm uppercase tracking-[0.16em] text-[#1A1A14]">
          Important Note
        </h3>
        <p className="font-editorial text-sm leading-relaxed text-[#7C786B]">
          This assessment is powered by AI and is intended for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with a qualified healthcare provider for accurate medical guidance.
        </p>
      </div>
    </div>
  )
}
