'use client'

import { useState, useRef, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  FileText,
  Upload,
  Loader2,
  X,
  CheckCircle2,
  Send,
} from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

interface Message {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export function UnifiedAssistant() {
  const { language, t } = useLanguage()
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isChatting, setIsChatting] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [reportInfo, setReportInfo] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessages([
      {
        id: '1',
        type: 'assistant',
        content: t('unified_assistant_welcome'),
        timestamp: new Date(),
      },
    ])
  }, [language, t])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!dragActive) setDragActive(true)
  }

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const rect = e.currentTarget.getBoundingClientRect()
    if (
      e.clientX <= rect.left ||
      e.clientX >= rect.right ||
      e.clientY <= rect.top ||
      e.clientY >= rect.bottom
    ) {
      setDragActive(false)
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]
      const isPdf =
        droppedFile.type === 'application/pdf' ||
        droppedFile.name.toLowerCase().endsWith('.pdf')

      if (isPdf) {
        setError(null)
        setFile(droppedFile)
      } else {
        setError(t('please_upload_pdf'))
      }
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      const isPdf =
        selectedFile.type === 'application/pdf' ||
        selectedFile.name.toLowerCase().endsWith('.pdf')

      if (isPdf) {
        setError(null)
        setFile(selectedFile)
      } else {
        setError(t('please_upload_pdf'))
      }
    }
  }

  const handleUploadAndAnalyze = async () => {
    if (!file) return

    setError(null)
    setIsUploading(true)
    setIsAnalyzing(true)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()
      if (response.ok) {
        setReportInfo(data.info)
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            type: 'assistant',
            content: t('analysis_success').replace('{fileName}', file.name),
            timestamp: new Date(),
          },
        ])
        setIsChatting(true)
      } else {
        setError(data.error || t('upload_failed'))
      }
    } catch (error) {
      console.error('Error uploading:', error)
      setError(t('error_connecting'))
    } finally {
      setIsUploading(false)
      setIsAnalyzing(false)
    }
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    const currentInput = input
    setInput('')
    setChatLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentInput,
          history: messages.map((m) => ({ role: m.type, content: m.content })),
          language: language,
        }),
      })

      const data = await response.json()
      if (response.ok) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          content: data.response,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantMessage])
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            type: 'assistant',
            content: `Error: ${data.error}`,
            timestamp: new Date(),
          },
        ])
      }
    } catch (error) {
      console.error('Error chatting:', error)
    } finally {
      setChatLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <div className="border-b border-[#1A1A14]/40 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 font-editorial text-xs uppercase tracking-[0.2em] text-[#7C786B] mb-2">
            <FileText className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
            <span>Laboratory Manuscript Analysis · Folio II</span>
          </div>
          <h1
            className="font-display text-[#1A1A14] leading-tight"
            style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.25rem)' }}
          >
            {t('report_assistant')}
          </h1>
          <p className="mt-2 font-display italic uppercase text-xs sm:text-sm tracking-[0.16em] text-[#7C786B]">
            {t('report_assistant_subtitle')}
          </p>
        </div>

        {reportInfo && (
          <div className="font-editorial text-xs uppercase tracking-[0.14em] text-[#7C786B]">
            Active File · <span className="text-[#1A1A14]">{reportInfo.filename}</span>
          </div>
        )}
      </div>

      {error && (
        <Card className="bg-[#E4E0C8] px-5 py-3.5 text-sm font-editorial text-[#1A1A14] flex items-center justify-between">
          <span>
            <strong className="font-display italic uppercase tracking-[0.12em] text-[#938B66] mr-2">
              Notice:
            </strong>
            {error}
          </span>
          <button
            onClick={() => setError(null)}
            className="ml-4 text-[#1A1A14] hover:text-[#938B66]"
          >
            <X className="h-4 w-4" />
          </button>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Side: Upload & Report Info */}
        <div className={isChatting ? 'lg:col-span-4' : 'lg:col-span-5'}>
          <Card className="h-full p-6 flex flex-col justify-between">
            {!isChatting ? (
              <div className="flex flex-col h-full min-h-[380px]">
                <div
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  className={`relative flex-1 flex flex-col items-center justify-center border border-dashed p-6 text-center transition-colors ${
                    dragActive
                      ? 'border-[#1A1A14] bg-[#E4E0C8]/70'
                      : 'border-[#1A1A14]/50 bg-[#E4E0C8]/40 hover:border-[#1A1A14]'
                  }`}
                >
                  <Upload
                    className="mb-4 h-9 w-9 text-[#1A1A14]"
                    strokeWidth={1.25}
                  />
                  <p className="mb-2 font-display text-xl text-[#1A1A14]">
                    {dragActive ? t('drop_report_now') : t('drop_report_here')}
                  </p>
                  <p className="mb-6 font-editorial text-xs uppercase tracking-[0.18em] text-[#7C786B]">
                    {t('pdf_max_size')}
                  </p>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                    accept=".pdf"
                    disabled={isUploading || isAnalyzing}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isUploading}
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    {t('browse_files')}
                  </Button>
                </div>

                {file && (
                  <div className="mt-5 flex items-center justify-between border border-[#1A1A14]/50 bg-[#E4E0C8] p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckCircle2 className="h-4 w-4 text-[#1A1A14] shrink-0" />
                      <div className="min-w-0">
                        <p className="font-display text-sm text-[#1A1A14] truncate">
                          {file.name}
                        </p>
                        <p className="font-editorial text-xs text-[#7C786B] tabular-nums">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null)
                        setReportInfo(null)
                        setIsChatting(false)
                      }}
                      className="p-1.5 text-[#1A1A14] hover:text-[#938B66]"
                      disabled={isUploading}
                      aria-label="Remove file"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <Button
                  onClick={handleUploadAndAnalyze}
                  disabled={!file || isUploading}
                  className="mt-5 w-full h-12 gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t('analyzing_report')}</span>
                    </>
                  ) : (
                    t('analyze_report')
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#1A1A14]/30 pb-3">
                  <h2 className="font-display italic text-xl text-[#1A1A14]">
                    {t('active_report')}
                  </h2>
                  <button
                    type="button"
                    className="font-editorial text-xs uppercase tracking-[0.14em] text-[#1A1A14] underline underline-offset-4 hover:text-[#938B66]"
                    onClick={() => {
                      setFile(null)
                      setReportInfo(null)
                      setIsChatting(false)
                      setMessages([
                        {
                          id: '1',
                          type: 'assistant',
                          content: t('unified_assistant_welcome'),
                          timestamp: new Date(),
                        },
                      ])
                    }}
                  >
                    {t('new_analysis')}
                  </button>
                </div>

                <div className="border border-[#1A1A14]/50 bg-[#E4E0C8] p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <FileText
                      className="h-5 w-5 text-[#1A1A14] shrink-0"
                      strokeWidth={1.5}
                    />
                    <div className="min-w-0">
                      <p className="font-display text-base text-[#1A1A14] truncate">
                        {file?.name}
                      </p>
                      <p className="font-editorial text-[11px] text-[#7C786B] uppercase tracking-[0.16em]">
                        {t('medical_document')}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-[#1A1A14]/30 font-editorial text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#7C786B]">{t('file_size')}:</span>
                      <span className="text-[#1A1A14] tabular-nums">
                        {((file?.size || 0) / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#7C786B]">{t('status')}:</span>
                      <span className="text-[#1A1A14] flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#938B66]" />
                        <span>{t('analyzed')}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#1A1A14]/30 pt-4">
                  <h3 className="font-editorial text-xs uppercase tracking-[0.16em] text-[#7C786B] mb-3">
                    {t('quick_tips')}
                  </h3>
                  <ul className="font-editorial text-sm text-[#1A1A14]/85 space-y-2 list-disc pl-4">
                    <li>{t('tip_1')}</li>
                    <li>{t('tip_2')}</li>
                    <li>{t('tip_3')}</li>
                    <li>{t('tip_4')}</li>
                  </ul>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Right Side: Chat Interface */}
        <div className={isChatting ? 'lg:col-span-8' : 'lg:col-span-7'}>
          <Card
            className={`h-[520px] flex flex-col bg-[#E4E0C8] transition-opacity duration-200 ${
              isChatting ? 'opacity-100' : 'opacity-60 pointer-events-none'
            }`}
          >
            <div className="border-b border-[#1A1A14]/40 px-6 py-3 flex items-center justify-between bg-[#D4D0B8]">
              <span className="font-editorial text-xs uppercase tracking-[0.18em] text-[#7C786B]">
                Consultation Dialogue
              </span>
              <span className="font-display italic text-xs text-[#1A1A14]">
                {isChatting ? 'Document Active' : 'Awaiting Upload'}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] px-5 py-4 border ${
                      message.type === 'user'
                        ? 'bg-[#1A1A14] text-[#E4E0C8] border-[#1A1A14]'
                        : 'bg-[#D4D0B8] text-[#1A1A14] border-[#1A1A14]/50'
                    }`}
                  >
                    <div className="whitespace-pre-wrap font-editorial text-base leading-relaxed">
                      {message.content}
                    </div>
                    <p
                      className={`mt-2 font-editorial text-[10px] uppercase tracking-[0.18em] ${
                        message.type === 'user'
                          ? 'text-[#E4E0C8]/70'
                          : 'text-[#7C786B]'
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-3 border border-[#1A1A14]/50 bg-[#D4D0B8] px-5 py-3">
                    <Loader2 className="h-4 w-4 animate-spin text-[#1A1A14]" />
                    <span className="font-editorial text-xs uppercase tracking-[0.16em] text-[#7C786B] italic">
                      {t('vira_thinking')}
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-[#1A1A14]/60 bg-[#D4D0B8] p-4">
              <div className="flex items-end gap-4">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSend()
                    }
                  }}
                  placeholder={
                    isChatting ? t('ask_about_report') : t('upload_to_start')
                  }
                  className="flex-1 border-0 border-b border-[#1A1A14]/60 bg-transparent px-1 py-2.5 font-editorial text-sm text-[#1A1A14] placeholder:text-[#7C786B] focus:border-[#1A1A14] focus:outline-none"
                  disabled={chatLoading || !isChatting}
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || chatLoading || !isChatting}
                  size="icon"
                  className="h-10 w-10 shrink-0"
                  aria-label="Send question"
                >
                  {chatLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
