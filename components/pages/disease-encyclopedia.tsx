'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Search, 
  BookOpen, 
  Loader2, 
  AlertCircle, 
  ShieldCheck, 
  Activity, 
  Info,
  ChevronRight,
  HeartPulse,
  Thermometer,
  Stethoscope,
  Pill,
  X,
  Tags,
  Gauge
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

interface DiseaseInfo {
  is_valid: boolean
  error_message?: string
  name: string
  classification: string
  risk_score: number
  description: string
  causes: string[]
  symptoms: string[]
  treatments: string[]
  risk_factors: string[]
  prevention: string[]
  outlook: string
}

const commonDiseases = [
  { name: 'Diabetes Mellitus', category: 'Chronic', icon: Activity },
  { name: 'Hypertension', category: 'Cardiovascular', icon: HeartPulse },
  { name: 'Influenza', category: 'Infectious', icon: Thermometer },
  { name: 'Asthma', category: 'Respiratory', icon: Wind },
  { name: 'Migraine', category: 'Neurological', icon: Brain },
  { name: 'Arthritis', category: 'Musculoskeletal', icon: Bone },
]

// Custom icons for categories not in common imports
function Wind(props: any) { return <Activity {...props} /> }
function Brain(props: any) { return <Activity {...props} /> }
function Bone(props: any) { return <Activity {...props} /> }

export function DiseaseEncyclopedia() {
  const { language, t } = useLanguage()
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<DiseaseInfo | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async (diseaseName: string) => {
    if (!diseaseName.trim()) return
    
    setLoading(true)
    setError(null)
    
    const apiKey = localStorage.getItem('gemini_api_key')
    if (!apiKey) {
      setError(t('please_set_api_key'))
      setLoading(false)
      return
    }

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://med-assistant-backend-z5qq.onrender.com'
      const response = await fetch(`${backendUrl}/api/disease-info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          disease: diseaseName,
          api_key: apiKey,
          language: language
        })
      })
      
      const data = await response.json()
      if (response.ok) {
        if (data.is_valid === false) {
          setError(data.error_message || t('not_known_disease'))
          setResult(null)
        } else {
          setResult(data)
        }
      } else {
        setError(data.error || t('failed_load_feed'))
      }
    } catch (err) {
      setError(t('error_connecting'))
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-foreground flex items-center justify-center gap-3">
          <BookOpen className="h-10 w-10 text-primary" />
          {t('medical_encyclopedia')}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('encyclopedia_subtitle')}
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-2xl mx-auto relative group">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input
            placeholder={t('disease_search_placeholder')}
            className="pl-12 py-6 text-lg rounded-2xl border-2 border-muted hover:border-primary/50 focus:border-primary transition-all shadow-sm"
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleSearch(searchTerm)}
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-16 top-1/2 -translate-y-1/2 p-1 hover:bg-muted rounded-full"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
          <Button 
            onClick={() => handleSearch(searchTerm)}
            disabled={loading || !searchTerm}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl px-6 h-10 bg-primary hover:bg-primary/90"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t('search')}
          </Button>
        </div>
      </div>

      {error && (
        <Card className="p-4 border-red-200 bg-red-50 text-red-600 flex items-center gap-3 max-w-2xl mx-auto">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </Card>
      )}

      {/* Search Result or Gallery */}
      {result ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Button 
            variant="ghost" 
            onClick={() => setResult(null)}
            className="mb-4 hover:bg-primary/5 text-primary font-semibold gap-2"
          >
            <ChevronRight className="h-4 w-4 rotate-180" />
            {t('back_to_encyclopedia')}
          </Button>

          <Card className="overflow-hidden border-0 shadow-xl bg-white rounded-3xl">
            <div className="bg-primary p-8 text-white">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-3xl font-bold mb-2">{result.name}</h2>
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                    <Tags className="h-4 w-4" />
                    <span>{result.classification}</span>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 min-w-[200px]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium opacity-80 flex items-center gap-2">
                      <Gauge className="h-4 w-4" />
                      {t('risk_level')}
                    </span>
                    <span className="text-xl font-bold">{result.risk_score}%</span>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[{ name: 'Risk', value: result.risk_score }]}>
                        <XAxis dataKey="name" hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                          labelStyle={{ display: 'none' }}
                        />
                        <Bar dataKey="value" radius={[10, 10, 10, 10]} barSize={40}>
                          <Cell fill={result.risk_score > 70 ? '#ef4444' : result.risk_score > 40 ? '#f59e0b' : '#10b981'} />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              <p className="text-primary-foreground/90 text-lg leading-relaxed">
                {result.description}
              </p>
            </div>
            
            <div className="p-8 grid gap-8 md:grid-cols-2">
              <section className="space-y-4">
                <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                  <Info className="h-5 w-5 text-blue-500" />
                  {t('causes')}
                </h3>
                <ul className="space-y-2">
                  {result.causes.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-4">
                <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                  <Stethoscope className="h-5 w-5 text-red-500" />
                  {t('symptoms')}
                </h3>
                <ul className="space-y-2">
                  {result.symptoms.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-red-500 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-4">
                <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                  <Pill className="h-5 w-5 text-green-500" />
                  {t('treatments_and_care')}
                </h3>
                <ul className="space-y-2">
                  {result.treatments.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-4">
                <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                  {t('risk_factors')}
                </h3>
                <ul className="space-y-2">
                  {result.risk_factors.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-4">
                <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                  <ShieldCheck className="h-5 w-5 text-teal-500" />
                  {t('prevention')}
                </h3>
                <ul className="space-y-2">
                  {result.prevention.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-teal-500 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-4">
                <h3 className="flex items-center gap-2 text-xl font-bold text-foreground">
                  <Activity className="h-5 w-5 text-purple-500" />
                  {t('outlook')}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {result.outlook}
                </p>
              </section>
            </div>
            
            <div className="bg-muted/30 p-4 text-center border-t border-muted">
              <p className="text-xs text-muted-foreground">
                {t('disclaimer_ai')}
              </p>
            </div>
          </Card>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in duration-700">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground">{t('common_conditions')}</h2>
            <div className="h-px flex-1 bg-muted mx-4" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {commonDiseases.map((disease) => {
              const Icon = disease.icon
              return (
                <button
                  key={disease.name}
                  onClick={() => handleSearch(disease.name)}
                  className="group relative p-6 bg-white rounded-2xl border border-muted shadow-sm hover:shadow-xl hover:border-primary transition-all duration-300 text-center flex flex-col items-center gap-3 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-sm leading-tight">{disease.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{disease.category}</p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Quick Guide */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-6 border-0 shadow-sm bg-blue-50/50">
              <div className="h-10 w-10 rounded-lg bg-blue-500 text-white flex items-center justify-center mb-4">
                <Search className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-blue-900 mb-2">{t('search_anything')}</h3>
              <p className="text-sm text-blue-700/80">{t('search_anything_desc')}</p>
            </Card>
            <Card className="p-6 border-0 shadow-sm bg-teal-50/50">
              <div className="h-10 w-10 rounded-lg bg-teal-500 text-white flex items-center justify-center mb-4">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-teal-900 mb-2">{t('prevention_first')}</h3>
              <p className="text-sm text-teal-700/80">{t('prevention_first_desc')}</p>
            </Card>
            <Card className="p-6 border-0 shadow-sm bg-purple-50/50">
              <div className="h-10 w-10 rounded-lg bg-purple-500 text-white flex items-center justify-center mb-4">
                <Info className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-purple-900 mb-2">{t('detailed_causes')}</h3>
              <p className="text-sm text-purple-700/80">{t('detailed_causes_desc')}</p>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
