'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Upload, Loader2, X, CheckCircle2 } from 'lucide-react'

export function ReportAnalyzer() {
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

  const handleAnalyze = async () => {
    if (!file) return

    setLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 3000))

    const mockResult = `Blood Report Analysis - ${file.name}

**Hemoglobin (Hb): 13.5 g/dL** ✓ Normal
The amount of oxygen-carrying protein in your red blood cells is healthy.

**Red Blood Cells (RBC): 4.8 million/μL** ✓ Normal
Your red blood cell count is within optimal range for oxygen transport.

**White Blood Cells (WBC): 7,200/μL** ✓ Normal
Your immune system cells are at healthy levels.

**Platelets: 250,000/μL** ✓ Normal
Blood clotting ability is functioning properly.

**Key Insights**:
✓ Overall blood profile looks healthy
✓ No significant abnormalities detected
→ Continue maintaining healthy lifestyle

**Recommendations**:
• Stay hydrated
• Maintain balanced diet with iron-rich foods
• Regular exercise and adequate sleep
• Follow up with routine checkups as recommended`

    setResult(mockResult)
    setLoading(false)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
          <FileText className="h-6 w-6" />
        </div>
        <h1 className="text-4xl font-bold text-foreground">Report Analyzer</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Upload your medical reports and get AI-assisted analysis
        </p>
      </div>

      {/* Upload Card */}
      <Card className="border-0 bg-gradient-to-br from-teal-50 to-teal-100/50 p-8 shadow-md">
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`mb-6 rounded-lg border-2 border-dashed px-8 py-12 text-center transition-colors ${
            dragActive ? 'border-secondary bg-secondary/10' : 'border-border hover:border-secondary/50'
          }`}
        >
          <Upload className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <p className="mb-2 text-base font-medium text-foreground">
            Drag and drop your report here
          </p>
          <p className="mb-4 text-sm text-muted-foreground">
            or click to browse your device (PDF, JPG, PNG)
          </p>
          <input
            type="file"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
            accept=".pdf,.jpg,.jpeg,.png"
            disabled={loading}
          />
          <label htmlFor="file-upload">
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer border-secondary text-secondary hover:bg-secondary/5"
              disabled={loading}
            >
              Browse Files
            </Button>
          </label>
        </div>

        {/* File Status */}
        {file && (
          <div className="mb-6 flex items-center justify-between rounded-lg bg-white p-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent" />
              <div>
                <p className="font-medium text-foreground">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <Button
              onClick={() => {
                setFile(null)
                setResult(null)
              }}
              variant="ghost"
              size="sm"
              disabled={loading}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        <Button
          onClick={handleAnalyze}
          disabled={!file || loading}
          className="w-full gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/90 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing Report...
            </>
          ) : (
            'Analyze Report'
          )}
        </Button>
      </Card>

      {/* Result Card */}
      {result && (
        <Card className="border-0 border-l-4 border-l-secondary bg-gradient-to-br from-teal-50 to-teal-100/30 p-8 shadow-md">
          <h2 className="mb-4 text-2xl font-bold text-foreground">Analysis Results</h2>
          <div className="space-y-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">
            {result}
          </div>
        </Card>
      )}
    </div>
  )
}
