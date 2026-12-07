'use client'

import { useState, useRef, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Send,
  User,
  Heart,
  Sparkles,
  Loader2,
  MessageCircle,
  BarChart2,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowLeft,
  X,
} from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface MentalHealthReport {
  summary: string
  mood_data: { part: string; score: number }[]
  key_points: string[]
  concerns: string[]
  recommendations: string[]
}

export function TherapySession() {
  const { language, t } = useLanguage()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showReport, setShowReport] = useState(false)
  const [report, setReport] = useState<MentalHealthReport | null>(null)
  const [generatingReport, setGeneratingReport] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    setError(null)
    const userMessage = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const response = await fetch('/api/therapy-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages,
          language: language,
        }),
      })

      const data = await response.json()
      if (response.ok) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: data.response },
        ])
      } else {
        setError(data.error || t('error_connecting'))
      }
    } catch (err) {
      setError(t('error_connecting'))
    } finally {
      setLoading(false)
    }
  }

  const handleEndSession = async () => {
    if (messages.length < 2) {
      setError('Please chat a bit more before ending the session.')
      return
    }

    setError(null)
    setGeneratingReport(true)
    try {
      const response = await fetch('/api/mental-health-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: messages,
          language: language,
        }),
      })

      const data = await response.json()
      if (response.ok) {
        setReport(data)
        setShowReport(true)
      } else {
        setError(data.error || 'Failed to generate report')
      }
    } catch (err) {
      setError('Error generating report')
    } finally {
      setGeneratingReport(false)
    }
  }

  if (showReport && report) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1A14]/40 pb-6">
          <div>
            <p className="font-editorial text-xs uppercase tracking-[0.2em] text-[#7C786B] mb-2 flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
              <span>Reflective Chronicle</span>
            </p>
            <h1
              className="font-display text-[#1A1A14]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
            >
              {t('mental_health_report')}
            </h1>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowReport(false)}
            className="gap-2 w-full sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t('back_to_chat')}</span>
          </Button>
        </div>

        <Card className="p-6 md:p-8 bg-[#D4D0B8]">
          <h2 className="font-display italic text-xl text-[#1A1A14] mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#938B66]" strokeWidth={1.5} />
            {t('session_summary')}
          </h2>
          <p className="font-editorial text-base text-[#1A1A14]/90 leading-relaxed">
            {report.summary}
          </p>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 bg-[#E4E0C8]">
            <h2 className="font-display italic text-xl text-[#1A1A14] mb-6 flex items-center gap-2">
              <Heart className="h-4 w-4 text-[#938B66]" strokeWidth={1.5} />
              {t('mood_intensity')}
            </h2>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.mood_data}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(26,26,20,0.18)"
                  />
                  <XAxis
                    dataKey="part"
                    stroke="#7C786B"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#7C786B"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 100]}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(147,139,102,0.15)' }}
                    contentStyle={{
                      backgroundColor: '#E4E0C8',
                      border: '1px solid rgba(26,26,20,0.6)',
                      borderRadius: '0px',
                      color: '#1A1A14',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="score">
                    {report.mood_data.map((_entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index % 2 === 0 ? '#1A1A14' : '#938B66'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6 bg-[#E4E0C8]">
            <h2 className="font-display italic text-xl text-[#1A1A14] mb-4 flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 text-[#938B66]"
                strokeWidth={1.5}
              />
              {t('key_points_discussed')}
            </h2>
            <ul className="space-y-3 font-editorial text-sm text-[#1A1A14]/85">
              {report.key_points.map((point, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="text-[#938B66]">—</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="font-display italic text-xl text-[#1A1A14] mb-4 flex items-center gap-2">
              <AlertCircle
                className="h-4 w-4 text-[#938B66]"
                strokeWidth={1.5}
              />
              {t('concerns_identified')}
            </h2>
            <ul className="space-y-3 font-editorial text-sm text-[#1A1A14]/85">
              {report.concerns.map((concern, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="text-[#938B66]">—</span>
                  <span>{concern}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="font-display italic text-xl text-[#1A1A14] mb-4 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-[#938B66]" strokeWidth={1.5} />
              {t('recommendations_for_you')}
            </h2>
            <ul className="space-y-3 font-editorial text-sm text-[#1A1A14]/85">
              {report.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="text-[#938B66]">—</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1A14]/40 pb-6">
        <div>
          <div className="flex items-center gap-2 font-editorial text-xs uppercase tracking-[0.2em] text-[#7C786B] mb-2">
            <MessageCircle className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
            <span>Quiet Counsel · Folio VII</span>
          </div>
          <h1
            className="font-display text-[#1A1A14] leading-tight"
            style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.25rem)' }}
          >
            {t('therapy_session')}
          </h1>
          <p className="mt-2 font-display italic uppercase text-xs sm:text-sm tracking-[0.16em] text-[#7C786B]">
            {t('therapy_subtitle')}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleEndSession}
          disabled={messages.length < 2 || generatingReport}
          className="gap-2 w-full sm:w-auto"
          size="sm"
        >
          {generatingReport ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <X className="h-4 w-4" />
          )}
          <span>{t('end_session')}</span>
        </Button>
      </div>

      {error && (
        <Card className="bg-[#E4E0C8] px-4 py-3 text-sm font-editorial text-[#1A1A14] flex items-center justify-between">
          <span>
            <strong className="font-display italic uppercase tracking-[0.12em] text-[#938B66] mr-2">
              Notice:
            </strong>
            {error}
          </span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="ml-4 text-[#1A1A14] hover:text-[#938B66]"
          >
            <X className="h-4 w-4" />
          </button>
        </Card>
      )}

      <Card className="h-[520px] overflow-hidden flex flex-col bg-[#E4E0C8]">
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 px-4">
              <div className="h-16 w-16 border border-[#1A1A14]/60 bg-[#D4D0B8] flex items-center justify-center">
                <Heart className="h-6 w-6 text-[#1A1A14]" strokeWidth={1.5} />
              </div>
              <div className="max-w-sm">
                <h3 className="font-display italic text-2xl text-[#1A1A14]">
                  {t('welcome')}
                </h3>
                <p className="font-editorial text-sm text-[#7C786B] mt-2 leading-relaxed">
                  {t('therapy_welcome')}
                </p>
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`flex gap-3 max-w-[90%] md:max-w-[80%] ${
                  msg.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`h-8 w-8 border border-[#1A1A14]/60 flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'user'
                      ? 'bg-[#1A1A14] text-[#E4E0C8]'
                      : 'bg-[#D4D0B8] text-[#1A1A14]'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <User className="h-3.5 w-3.5" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-[#938B66]" />
                  )}
                </div>
                <div
                  className={`px-5 py-3.5 border ${
                    msg.role === 'user'
                      ? 'bg-[#1A1A14] text-[#E4E0C8] border-[#1A1A14]'
                      : 'bg-[#D4D0B8] text-[#1A1A14] border-[#1A1A14]/50'
                  }`}
                >
                  <p className="font-editorial text-base whitespace-pre-wrap leading-relaxed">
                    {msg.content}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[80%]">
                <div className="h-8 w-8 border border-[#1A1A14]/60 bg-[#D4D0B8] flex items-center justify-center">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1A1A14]" />
                </div>
                <div className="px-4 py-3 border border-[#1A1A14]/50 bg-[#D4D0B8] font-editorial text-xs uppercase tracking-[0.16em] italic text-[#7C786B]">
                  {t('vira_friend_thinking')}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-[#D4D0B8] border-t border-[#1A1A14]/60">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex items-end gap-4"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('type_message_here')}
              className="flex-1"
            />
            <Button
              type="submit"
              size="icon"
              className="h-10 w-10 shrink-0"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  )
}
