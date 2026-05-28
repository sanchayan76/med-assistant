'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Stethoscope, Loader2, ArrowRight } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

export function SymptomAssessment() {
  const { language, t } = useLanguage()
  const [symptoms, setSymptoms] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!symptoms.trim()) return

    const apiKey = localStorage.getItem('gemini_api_key')
    if (!apiKey) {
      alert('Please set your Gemini API Key in the top navigation bar first.')
      return
    }

    setLoading(true)
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://med-assistant-backend-z5qq.onrender.com'
      const response = await fetch(`${backendUrl}/api/analyze-symptoms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: symptoms,
          api_key: apiKey,
          language: language
        }),
      })

      const data = await response.json()
      if (response.ok) {
        setResult(data.response)
      } else {
        alert(data.error || 'Analysis failed')
      }
    } catch (error) {
      console.error('Error analyzing symptoms:', error)
      alert('Error connecting to backend')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Stethoscope className="h-6 w-6" />
        </div>
        <h1 className="text-4xl font-bold text-foreground">Symptom Assessment</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Describe your symptoms and get AI-powered health insights
        </p>
      </div>

      {/* Input Card */}
      <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100/50 p-8 shadow-md">
        <label className="mb-3 block text-sm font-semibold text-foreground">
          Describe Your Symptoms
        </label>
        <textarea
          value={symptoms}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setSymptoms(e.target.value)}
          placeholder="E.g., I have a headache and mild fever for 2 days, along with body aches..."
          className="mb-6 w-full rounded-lg border border-border bg-white p-4 font-sans text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          rows={8}
          disabled={loading}
        />

        <Button
          onClick={handleAnalyze}
          disabled={!symptoms.trim() || loading}
          className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              Analyze Symptoms
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </Card>

      {/* Result Card */}
      {result && (
        <Card className="border-0 border-l-4 border-l-accent bg-gradient-to-br from-green-50 to-green-100/30 p-8 shadow-md">
          <h2 className="mb-4 text-2xl font-bold text-foreground">Analysis Results</h2>
          <div className="space-y-3 text-base leading-relaxed text-muted-foreground">
            {result.split('\n\n').map((paragraph, idx) => (
              <div key={idx} className="whitespace-pre-wrap">
                {paragraph}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Info Card */}
      <Card className="border-0 bg-gradient-to-r from-primary/5 to-accent/5 p-6 shadow-sm">
        <h3 className="mb-2 font-semibold text-foreground">Important Note</h3>
        <p className="text-sm text-muted-foreground">
          This assessment is powered by AI and is intended for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with a qualified healthcare provider for accurate medical guidance.
        </p>
      </Card>
    </div>
  )
}
