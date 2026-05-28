'use client'

import { useState, useRef, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Upload, Loader2, X, CheckCircle2, MessageSquare, Send } from 'lucide-react'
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
  
  const [messages, setMessages] = useState<Message[]>([])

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
  const [input, setInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Simple and robust drag handlers
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!dragActive) setDragActive(true)
  }

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Only set to false if we're leaving the container, not just entering a child
    const rect = e.currentTarget.getBoundingClientRect();
    if (
      e.clientX <= rect.left ||
      e.clientX >= rect.right ||
      e.clientY <= rect.top ||
      e.clientY >= rect.bottom
    ) {
      setDragActive(false);
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]
      const isPdf = droppedFile.type === 'application/pdf' || 
                    droppedFile.name.toLowerCase().endsWith('.pdf')
      
      if (isPdf) {
        setFile(droppedFile)
      } else {
        alert(t('please_upload_pdf'))
      }
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      const isPdf = selectedFile.type === 'application/pdf' || 
                    selectedFile.name.toLowerCase().endsWith('.pdf')
      
      if (isPdf) {
        setFile(selectedFile)
      } else {
        alert(t('please_upload_pdf'))
      }
    }
  }

  const handleUploadAndAnalyze = async () => {
    if (!file) return

    const apiKey = localStorage.getItem('gemini_api_key')
    if (!apiKey) {
      alert(t('please_set_api_key'))
      return
    }

    setIsUploading(true)
    setIsAnalyzing(true)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('api_key', apiKey)

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://med-assistant-backend-z5qq.onrender.com'
      const response = await fetch(`${backendUrl}/api/upload`, {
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
        alert(data.error || t('upload_failed'))
      }
    } catch (error) {
      console.error('Error uploading:', error)
      alert(t('error_connecting'))
    } finally {
      setIsUploading(false)
      setIsAnalyzing(false)
    }
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const apiKey = localStorage.getItem('gemini_api_key')
    if (!apiKey) {
      alert(t('please_set_api_key'))
      return
    }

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
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://med-assistant-backend-z5qq.onrender.com'
      const response = await fetch(`${backendUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentInput,
          history: messages.map(m => ({ role: m.type, content: m.content })),
          api_key: apiKey,
          language: language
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
    <div className="flex h-full flex-col gap-6 p-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-border bg-card px-6 py-4 shadow-sm rounded-xl flex-shrink-0">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-secondary-foreground shadow-inner">
          <FileText className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('report_assistant')}</h1>
          <p className="text-sm text-muted-foreground">{t('report_assistant_subtitle')}</p>
        </div>
      </div>

      <div className="flex flex-1 gap-6 overflow-hidden min-h-0">
        {/* Left Side: Upload & Report Info */}
        <div className={`flex flex-col gap-6 transition-all duration-300 ${isChatting ? 'w-1/3' : 'w-full'} min-h-0`}>
          <Card className="flex-1 border-0 bg-gradient-to-br from-teal-50 to-teal-100/50 p-6 shadow-lg overflow-y-auto min-h-0 relative">
            {!isChatting ? (
              <div className="flex flex-col h-full min-h-[400px]">
                <div
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  className={`relative flex-1 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-200 ${
                    dragActive 
                      ? 'border-secondary bg-secondary/20 scale-[0.99] ring-4 ring-secondary/10' 
                      : 'border-border hover:border-secondary/50'
                  }`}
                >
                  {/* Visual feedback overlay when dragging */}
                  {dragActive && (
                    <div className="absolute inset-0 bg-secondary/5 rounded-2xl flex items-center justify-center z-10 pointer-events-none">
                      <div className="bg-white p-6 rounded-full shadow-xl animate-bounce">
                        <Upload className="h-12 w-12 text-secondary" />
                      </div>
                    </div>
                  )}
                  
                  <Upload className={`mb-4 h-12 w-12 transition-colors duration-200 ${dragActive ? 'text-secondary' : 'text-secondary/60'}`} />
                  <p className="mb-2 text-lg font-semibold text-foreground">
                    {dragActive ? t('drop_report_now') : t('drop_report_here')}
                  </p>
                  <p className="mb-6 text-sm text-muted-foreground">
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
                  <label htmlFor="file-upload">
                    <Button
                      type="button"
                      variant="outline"
                      className="cursor-pointer border-secondary text-secondary hover:bg-secondary/5 h-11 px-8 rounded-full transition-all"
                      disabled={isUploading}
                      onClick={() => document.getElementById('file-upload')?.click()}
                    >
                      {t('browse_files')}
                    </Button>
                  </label>
                </div>

                {file && (
                  <div className="mt-6 flex items-center justify-between rounded-xl bg-white p-4 shadow-sm border border-teal-100">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
                        <CheckCircle2 className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground truncate max-w-[200px]">{file.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => {
                        setFile(null)
                        setReportInfo(null)
                        setIsChatting(false)
                      }}
                      variant="ghost"
                      size="icon"
                      className="rounded-full hover:bg-red-50 hover:text-red-500"
                      disabled={isUploading}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                )}

                <Button
                  onClick={handleUploadAndAnalyze}
                  disabled={!file || isUploading}
                  className="mt-6 w-full h-12 gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-md rounded-xl"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      {t('analyzing_report')}
                    </>
                  ) : (
                    t('analyze_report')
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-teal-800">{t('active_report')}</h2>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-teal-600 hover:bg-teal-200/50 rounded-full"
                    onClick={() => {
                      setFile(null)
                      setReportInfo(null)
                      setIsChatting(false)
                      setMessages([{
                        id: '1',
                        type: 'assistant',
                        content: t('unified_assistant_welcome'),
                        timestamp: new Date(),
                      }])
                    }}
                  >
                    {t('new_analysis')}
                  </Button>
                </div>
                
                <div className="rounded-xl bg-white p-5 shadow-sm border border-teal-100">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-12 w-12 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                      <FileText className="h-7 w-7" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-foreground truncate">{file?.name}</p>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">{t('medical_document')}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3 pt-3 border-t border-teal-50">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t('file_size')}:</span>
                      <span className="font-medium">{((file?.size || 0) / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t('status')}:</span>
                      <span className="text-green-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> {t('analyzed')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-teal-200/20 rounded-xl p-5 border border-teal-200/50">
                  <h3 className="text-sm font-bold text-teal-800 mb-2">{t('quick_tips')}</h3>
                  <ul className="text-xs text-teal-700 space-y-2 list-disc pl-4">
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
        <Card className={`flex-1 flex flex-col border-0 shadow-lg overflow-hidden transition-all duration-300 ${isChatting ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          <div className="flex-1 overflow-y-auto bg-white p-6 scroll-smooth">
            <div className="space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-5 py-3 shadow-sm ${
                      message.type === 'user'
                        ? 'bg-secondary text-secondary-foreground rounded-tr-none'
                        : 'bg-slate-50 text-slate-800 border border-slate-100 rounded-tl-none'
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
                      {message.content}
                    </div>
                    <p
                      className={`mt-2 text-[10px] font-medium uppercase tracking-widest ${
                        message.type === 'user' ? 'text-secondary-foreground/60' : 'text-slate-400'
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
                  <div className="flex items-center gap-3 rounded-2xl bg-slate-50 border border-slate-100 px-5 py-3 shadow-sm">
                    <Loader2 className="h-4 w-4 animate-spin text-secondary" />
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">{t('vira_thinking')}</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="border-t border-slate-100 bg-white p-5">
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSend()
                  }
                }}
                placeholder={isChatting ? t('ask_about_report') : t('upload_to_start')}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-secondary focus:outline-none focus:ring-4 focus:ring-secondary/10 transition-all"
                disabled={chatLoading || !isChatting}
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || chatLoading || !isChatting}
                className="h-12 w-12 p-0 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-md transition-transform active:scale-95"
              >
                {chatLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
