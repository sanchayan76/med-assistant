'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Pill, Loader2, ArrowRight, Upload, X, CheckCircle2 } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

export function PrescriptionDecoder() {
  const { language } = useLanguage()
  const [prescription, setPrescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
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

    setLoading(true)
    setError(null)
    const formData = new FormData()
    formData.append('language', language)
    if (file) {
      formData.append('file', file)
    } else {
      formData.append('text', prescription)
    }

    try {
      const response = await fetch('/api/analyze-prescription', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()
      if (response.ok) {
        setResult(data.response)
      } else {
        setError(data.error || 'Decoding failed')
      }
    } catch (error) {
      console.error('Error decoding prescription:', error)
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
          <Pill className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
          <span>Apothecary Index · Folio V</span>
        </div>
        <h1
          className="font-display text-[#1A1A14] leading-tight"
          style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.5rem)' }}
        >
          Prescription Decoder
        </h1>
        <p className="mt-2 font-display italic uppercase text-sm tracking-[0.16em] text-[#7C786B]">
          Understand your medications and how to take them safely
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Text Input Panel */}
        <Card className="p-6">
          <label className="mb-3 block font-editorial text-xs uppercase tracking-[0.18em] text-[#7C786B]">
            Enter Prescription Text
          </label>
          <textarea
            value={prescription}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setPrescription(e.target.value)
            }
            placeholder="E.g., Amoxicillin 500mg - 1 tablet 3 times daily for 7 days..."
            className="w-full rounded-none border-0 border-b border-[#1A1A14]/60 bg-transparent px-1 py-3 font-editorial text-base text-[#1A1A14] placeholder:text-[#7C786B] focus:border-[#1A1A14] focus:outline-none"
            rows={6}
            disabled={loading || !!file}
          />
        </Card>

        {/* File Upload Panel */}
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <label className="mb-3 block font-editorial text-xs uppercase tracking-[0.18em] text-[#7C786B]">
              Or Upload Prescription PDF
            </label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center border border-dashed h-[160px] transition-colors ${
                dragActive
                  ? 'border-[#1A1A14] bg-[#E4E0C8]/70'
                  : 'border-[#1A1A14]/50 bg-[#E4E0C8]/40 hover:border-[#1A1A14]'
              } ${prescription.trim() ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <Upload
                className="mb-2 h-7 w-7 text-[#1A1A14]"
                strokeWidth={1.25}
              />
              <p className="font-display text-sm text-[#1A1A14]">Drop PDF here</p>
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                id="prescription-upload"
                accept=".pdf"
                disabled={loading || !!prescription.trim()}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                disabled={loading || !!prescription.trim()}
                onClick={() =>
                  document.getElementById('prescription-upload')?.click()
                }
              >
                Browse
              </Button>
            </div>
          </div>

          {file && (
            <div className="mt-4 flex items-center justify-between border border-[#1A1A14]/50 bg-[#E4E0C8] p-3">
              <div className="flex items-center gap-2 overflow-hidden">
                <CheckCircle2 className="h-4 w-4 text-[#1A1A14] shrink-0" />
                <span className="font-editorial text-sm text-[#1A1A14] truncate">
                  {file.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="p-1 text-[#1A1A14] hover:text-[#938B66]"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </Card>
      </div>

      <Button
        onClick={handleExplain}
        disabled={(!prescription.trim() && !file) || loading}
        className="w-full h-12 gap-3"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Decoding...</span>
          </>
        ) : (
          <>
            <span>Explain Prescription</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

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
            Formulation Notes
          </p>
          <h2 className="mb-6 pb-4 border-b border-[#1A1A14]/30 font-display text-2xl text-[#1A1A14]">
            Medication Explanation
          </h2>
          <div className="space-y-3 font-editorial text-base leading-[1.8] text-[#1A1A14] whitespace-pre-wrap">
            {result}
          </div>
        </Card>
      )}

      {/* Info Panel */}
      <div className="border-t border-[#1A1A14]/40 pt-6">
        <h3 className="mb-2 font-display italic text-sm uppercase tracking-[0.16em] text-[#1A1A14]">
          Safety Reminder
        </h3>
        <p className="font-editorial text-sm leading-relaxed text-[#7C786B]">
          This tool provides general information about medications. Always follow your doctor&apos;s instructions and consult a pharmacist if you have specific questions about your prescription or potential side effects.
        </p>
      </div>
    </div>
  )
}
