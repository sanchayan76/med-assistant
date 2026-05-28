import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Pill, Loader2, ArrowRight, Upload, X, CheckCircle2 } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

export function PrescriptionDecoder() {
  const { language, t } = useLanguage()
  const [prescription, setPrescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const droppedFiles = e.dataTransfer.files
    if (droppedFiles && droppedFiles[0]) {
      setFile(droppedFiles[0])
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleExplain = async () => {
    if (!prescription.trim() && !file) return

    const apiKey = localStorage.getItem('gemini_api_key')
    if (!apiKey) {
      alert('Please set your Gemini API Key in the top navigation bar first.')
      return
    }

    setLoading(true)
    const formData = new FormData()
    formData.append('api_key', apiKey)
    formData.append('language', language)
    if (file) {
      formData.append('file', file)
    } else {
      formData.append('text', prescription)
    }

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://med-assistant-backend-z5qq.onrender.com'
      const response = await fetch(`${backendUrl}/api/analyze-prescription`, {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()
      if (response.ok) {
        setResult(data.response)
      } else {
        alert(data.error || 'Decoding failed')
      }
    } catch (error) {
      console.error('Error decoding prescription:', error)
      alert('Error connecting to backend')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500 text-white">
          <Pill className="h-6 w-6" />
        </div>
        <h1 className="text-4xl font-bold text-foreground">Prescription Decoder</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Understand your medications and how to take them safely
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Text Input Card */}
        <Card className="border-0 bg-gradient-to-br from-purple-50 to-purple-100/50 p-6 shadow-md">
          <label className="mb-3 block text-sm font-semibold text-foreground">
            Enter Prescription Text
          </label>
          <textarea
            value={prescription}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPrescription(e.target.value)}
            placeholder="E.g., Amoxicillin 500mg - 1 tablet 3 times daily for 7 days..."
            className="mb-4 w-full rounded-lg border border-border bg-white p-4 font-sans text-base text-foreground placeholder:text-muted-foreground focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            rows={6}
            disabled={loading || !!file}
          />
        </Card>

        {/* File Upload Card */}
        <Card className="border-0 bg-gradient-to-br from-purple-50 to-purple-100/50 p-6 shadow-md">
          <label className="mb-3 block text-sm font-semibold text-foreground">
            Or Upload Prescription PDF
          </label>
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed h-[160px] transition-colors ${
              dragActive ? 'border-purple-500 bg-purple-500/10' : 'border-border hover:border-purple-500/50'
            } ${prescription.trim() ? 'opacity-50 pointer-events-none' : ''}`}
          >
            <Upload className="mb-2 h-8 w-8 text-purple-400" />
            <p className="text-sm font-medium text-foreground">Drop PDF here</p>
            <input
              type="file"
              onChange={handleFileChange}
              className="hidden"
              id="prescription-upload"
              accept=".pdf"
              disabled={loading || !!prescription.trim()}
            />
            <label htmlFor="prescription-upload">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2 text-purple-600 hover:bg-purple-50"
                disabled={loading || !!prescription.trim()}
              >
                Browse
              </Button>
            </label>
          </div>

          {file && (
            <div className="mt-4 flex items-center justify-between rounded-lg bg-white p-3 border border-purple-100 shadow-sm">
              <div className="flex items-center gap-2 overflow-hidden">
                <CheckCircle2 className="h-4 w-4 text-purple-500" />
                <span className="text-sm font-medium truncate">{file.name}</span>
              </div>
              <Button onClick={() => setFile(null)} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500">
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </Card>
      </div>

      <Button
        onClick={handleExplain}
        disabled={(!prescription.trim() && !file) || loading}
        className="w-full h-12 gap-2 bg-purple-500 text-white hover:bg-purple-600 shadow-md"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Decoding...
          </>
        ) : (
          <>
            Explain Prescription
            <ArrowRight className="h-5 w-5" />
          </>
        )}
      </Button>

      {/* Result Card */}
      {result && (
        <Card className="border-0 border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100/30 p-8 shadow-md">
          <h2 className="mb-4 text-2xl font-bold text-foreground">Medication Explanation</h2>
          <div className="space-y-3 text-base leading-relaxed text-muted-foreground whitespace-pre-wrap">
            {result}
          </div>
        </Card>
      )}

      {/* Info Card */}
      <Card className="border-0 bg-gradient-to-r from-primary/5 to-accent/5 p-6 shadow-sm">
        <h3 className="mb-2 font-semibold text-foreground">Safety Reminder</h3>
        <p className="text-sm text-muted-foreground">
          This tool provides general information about medications. Always follow your doctor's instructions and consult a pharmacist if you have specific questions about your prescription or potential side effects.
        </p>
      </Card>
    </div>
  )
}
