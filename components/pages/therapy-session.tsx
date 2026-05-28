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
  X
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
  Cell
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
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const apiKey = localStorage.getItem('gemini_api_key')
    if (!apiKey) {
      alert(t('please_set_api_key'))
      return
    }

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://med-assistant-backend-z5qq.onrender.com'
      const response = await fetch(`${backendUrl}/api/therapy-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages,
          api_key: apiKey,
          language: language
        })
      })

      const data = await response.json()
      if (response.ok) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }])
      } else {
        alert(data.error || t('error_connecting'))
      }
    } catch (err) {
      alert(t('error_connecting'))
    } finally {
      setLoading(false)
    }
  }

  const handleEndSession = async () => {
    if (messages.length < 2) {
      alert('Please chat a bit more before ending the session.')
      return
    }

    const apiKey = localStorage.getItem('gemini_api_key')
    if (!apiKey) return

    setGeneratingReport(true)
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://med-assistant-backend-z5qq.onrender.com'
      const response = await fetch(`${backendUrl}/api/mental-health-report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: messages,
          api_key: apiKey,
          language: language
        })
      })

      const data = await response.json()
      if (response.ok) {
        setReport(data)
        setShowReport(true)
      } else {
        alert(data.error || 'Failed to generate report')
      }
    } catch (err) {
      alert('Error generating report')
    } finally {
      setGeneratingReport(false)
    }
  }

  if (showReport && report) {
    return (
      <div className="max-w-4xl mx-auto space-y-4 md:space-y-8 p-2 md:p-4 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
            <BarChart2 className="h-6 w-6 md:h-8 md:w-8 text-primary" />
            {t('mental_health_report')}
          </h1>
          <Button variant="outline" onClick={() => setShowReport(false)} className="gap-2 w-full sm:w-auto">
            <ArrowLeft className="h-4 w-4" />
            {t('back_to_chat')}
          </Button>
        </div>

        <Card className="p-4 md:p-6 border-primary/20 bg-primary/5">
          <h2 className="text-lg md:text-xl font-semibold mb-3 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {t('session_summary')}
          </h2>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
            {report.summary}
          </p>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <Card className="p-4 md:p-6">
            <h2 className="text-lg md:text-xl font-semibold mb-6 flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-500" />
              {t('mood_intensity')}
            </h2>
            <div className="h-[250px] md:h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.mood_data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground)/0.2)" />
                  <XAxis dataKey="part" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--primary)/0.1)' }}
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {report.mood_data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(var(--primary) / ${0.4 + (index * 0.15)})`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <h2 className="text-lg md:text-xl font-semibold mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              {t('key_points_discussed')}
            </h2>
            <ul className="space-y-3 text-sm md:text-base">
              {report.key_points.map((point, i) => (
                <li key={i} className="flex gap-3 text-muted-foreground">
                  <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <Card className="p-4 md:p-6 border-red-500/20 bg-red-500/5">
            <h2 className="text-lg md:text-xl font-semibold mb-4 flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              {t('concerns_identified')}
            </h2>
            <ul className="space-y-3 text-sm md:text-base">
              {report.concerns.map((concern, i) => (
                <li key={i} className="flex gap-3 text-muted-foreground">
                  <div className="h-2 w-2 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                  {concern}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-4 md:p-6 border-green-500/20 bg-green-500/5">
            <h2 className="text-lg md:text-xl font-semibold mb-4 flex items-center gap-2 text-green-600">
              <Lightbulb className="h-5 w-5" />
              {t('recommendations_for_you')}
            </h2>
            <ul className="space-y-3 text-sm md:text-base">
              {report.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-3 text-muted-foreground">
                  <div className="h-2 w-2 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-10rem)] md:h-[calc(100vh-12rem)] flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
            <MessageCircle className="h-6 w-6 md:h-8 md:w-8 text-primary" />
            {t('therapy_session')}
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">{t('therapy_subtitle')}</p>
        </div>
        <Button 
          variant="destructive" 
          onClick={handleEndSession} 
          disabled={messages.length < 2 || generatingReport}
          className="gap-2 w-full sm:w-auto"
          size="sm"
        >
          {generatingReport ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
          {t('end_session')}
        </Button>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col border-primary/10 shadow-lg mx-2 md:mx-0">
        <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-4 md:space-y-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 px-4">
              <div className="h-16 w-16 md:h-20 md:w-20 rounded-full bg-primary/10 flex items-center justify-center">
                <Heart className="h-8 w-8 md:h-10 md:w-10 text-primary animate-pulse" />
              </div>
              <div className="max-w-sm">
                <h3 className="text-lg md:text-xl font-semibold">{t('welcome')}</h3>
                <p className="text-xs md:text-sm text-muted-foreground mt-2">{t('therapy_welcome')}</p>
              </div>
            </div>
          )}
          
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-2 md:gap-3 max-w-[90%] md:max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`h-7 w-7 md:h-8 md:w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted border border-border'
                }`}>
                  {msg.role === 'user' ? <User className="h-3.5 w-3.5 md:h-4 md:w-4" /> : <Sparkles className="h-3.5 w-3.5 md:h-4 md:w-4 text-primary" />}
                </div>
                <div className={`p-3 md:p-4 rounded-2xl shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-none' 
                    : 'bg-card border border-border rounded-tl-none'
                }`}>
                  <p className="text-sm md:text-base whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                </div>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[80%]">
                <div className="h-8 w-8 rounded-full bg-muted border border-border flex items-center justify-center">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </div>
                <div className="p-4 rounded-2xl bg-card border border-border rounded-tl-none italic text-muted-foreground">
                  {t('vira_friend_thinking')}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-background border-t border-border">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex gap-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('type_message_here')}
              className="flex-1 h-12 bg-muted/50 border-primary/20 focus-visible:ring-primary"
            />
            <Button type="submit" size="icon" className="h-12 w-12 rounded-full shadow-md hover:shadow-lg transition-all" disabled={!input.trim() || loading}>
              <Send className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  )
}
