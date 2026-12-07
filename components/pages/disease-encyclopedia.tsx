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
  Gauge,
} from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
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
  { name: 'Asthma', category: 'Respiratory', icon: Activity },
  { name: 'Migraine', category: 'Neurological', icon: Activity },
  { name: 'Arthritis', category: 'Musculoskeletal', icon: Activity },
]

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

    try {
      const response = await fetch('/api/disease-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disease: diseaseName,
          language: language,
        }),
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
    <div className="space-y-10 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-3 border-b border-[#1A1A14]/40 pb-8">
        <div className="inline-flex items-center gap-2 font-editorial text-xs uppercase tracking-[0.22em] text-[#7C786B]">
          <BookOpen className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
          <span>Compendium of Conditions · Folio III</span>
        </div>
        <h1
          className="font-display text-[#1A1A14] leading-tight"
          style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)' }}
        >
          {t('medical_encyclopedia')}
        </h1>
        <p className="font-display italic uppercase text-xs sm:text-sm tracking-[0.16em] text-[#7C786B] max-w-2xl mx-auto">
          {t('encyclopedia_subtitle')}
        </p>
      </div>

      {/* Bottom-Border Search Bar */}
      <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-end gap-4">
        <div className="relative flex-1 flex items-center border-b border-[#1A1A14]/60 focus-within:border-[#1A1A14]">
          <Search
            className="h-4 w-4 text-[#7C786B] mr-3 shrink-0"
            strokeWidth={1.5}
          />
          <Input
            placeholder={t('disease_search_placeholder')}
            className="border-0 focus-visible:border-0 px-0 py-3 text-base"
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSearchTerm(e.target.value)
            }
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) =>
              e.key === 'Enter' && handleSearch(searchTerm)
            }
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="p-1.5 text-[#7C786B] hover:text-[#1A1A14]"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button
          onClick={() => handleSearch(searchTerm)}
          disabled={loading || !searchTerm}
          className="px-8"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t('search')}
        </Button>
      </div>

      {error && (
        <Card className="p-4 bg-[#E4E0C8] text-[#1A1A14] flex items-center gap-3 max-w-2xl mx-auto">
          <AlertCircle className="h-4 w-4 text-[#938B66] shrink-0" />
          <p className="font-editorial text-sm">{error}</p>
        </Card>
      )}

      {/* Search Result or Gallery */}
      {result ? (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setResult(null)}
            className="inline-flex items-center gap-2 font-editorial text-xs uppercase tracking-[0.16em] text-[#1A1A14] underline underline-offset-4 hover:text-[#938B66]"
          >
            <ChevronRight className="h-3.5 w-3.5 rotate-180" />
            <span>{t('back_to_encyclopedia')}</span>
          </button>

          <Card className="overflow-hidden bg-[#E4E0C8]">
            <div className="bg-[#D4D0B8] border-b border-[#1A1A14]/60 p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-5">
                <div>
                  <p className="font-editorial text-xs uppercase tracking-[0.18em] text-[#7C786B] mb-2">
                    Classification · {result.classification}
                  </p>
                  <h2
                    className="font-display text-[#1A1A14] leading-tight"
                    style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
                  >
                    {result.name}
                  </h2>
                </div>

                <div className="border border-[#1A1A14]/50 bg-[#E4E0C8] p-4 min-w-[220px]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-editorial text-xs uppercase tracking-[0.16em] text-[#7C786B] flex items-center gap-2">
                      <Gauge className="h-3.5 w-3.5 text-[#1A1A14]" />
                      {t('risk_level')}
                    </span>
                    <span className="font-display text-xl text-[#1A1A14] tabular-nums">
                      {result.risk_score}%
                    </span>
                  </div>
                  <div className="h-36 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[{ name: 'Risk', value: result.risk_score }]}>
                        <XAxis dataKey="name" hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#E4E0C8',
                            border: '1px solid rgba(26,26,20,0.6)',
                            borderRadius: '0px',
                            color: '#1A1A14',
                          }}
                          labelStyle={{ display: 'none' }}
                        />
                        <Bar dataKey="value" barSize={36}>
                          <Cell
                            fill={result.risk_score > 70 ? '#1A1A14' : '#938B66'}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              <p className="font-editorial text-base md:text-lg leading-relaxed text-[#1A1A14]/90 max-w-3xl">
                {result.description}
              </p>
            </div>

            <div className="p-6 md:p-8 grid gap-8 md:grid-cols-2">
              <section className="space-y-3 border-b border-[#1A1A14]/25 pb-6">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <Info className="h-4 w-4 text-[#938B66]" strokeWidth={1.5} />
                  {t('causes')}
                </h3>
                <ul className="space-y-2 font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.causes.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#938B66] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3 border-b border-[#1A1A14]/25 pb-6">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <Stethoscope
                    className="h-4 w-4 text-[#938B66]"
                    strokeWidth={1.5}
                  />
                  {t('symptoms')}
                </h3>
                <ul className="space-y-2 font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.symptoms.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#938B66] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3 border-b border-[#1A1A14]/25 pb-6">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <Pill className="h-4 w-4 text-[#938B66]" strokeWidth={1.5} />
                  {t('treatments_and_care')}
                </h3>
                <ul className="space-y-2 font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.treatments.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#938B66] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3 border-b border-[#1A1A14]/25 pb-6">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <AlertCircle
                    className="h-4 w-4 text-[#938B66]"
                    strokeWidth={1.5}
                  />
                  {t('risk_factors')}
                </h3>
                <ul className="space-y-2 font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.risk_factors.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#938B66] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <ShieldCheck
                    className="h-4 w-4 text-[#938B66]"
                    strokeWidth={1.5}
                  />
                  {t('prevention')}
                </h3>
                <ul className="space-y-2 font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.prevention.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#938B66] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <Activity
                    className="h-4 w-4 text-[#938B66]"
                    strokeWidth={1.5}
                  />
                  {t('outlook')}
                </h3>
                <p className="font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.outlook}
                </p>
              </section>
            </div>

            <div className="bg-[#D4D0B8] p-4 text-center border-t border-[#1A1A14]/40">
              <p className="font-editorial text-xs uppercase tracking-[0.14em] text-[#7C786B]">
                {t('disclaimer_ai')}
              </p>
            </div>
          </Card>
        </div>
      ) : (
        <div className="space-y-10">
          <div className="flex items-center gap-4">
            <h2 className="font-display italic text-2xl text-[#1A1A14] whitespace-nowrap">
              {t('common_conditions')}
            </h2>
            <div className="h-px flex-1 bg-[#1A1A14]/40" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {commonDiseases.map((disease) => {
              const Icon = disease.icon
              return (
                <button
                  key={disease.name}
                  type="button"
                  onClick={() => handleSearch(disease.name)}
                  className="group p-5 bg-[#D4D0B8] border border-[#1A1A14]/60 hover:bg-[#1A1A14] hover:text-[#E4E0C8] transition-colors text-center flex flex-col items-center gap-3"
                >
                  <Icon
                    className="h-5 w-5 text-[#1A1A14] group-hover:text-[#E4E0C8]"
                    strokeWidth={1.5}
                  />
                  <div>
                    <h3 className="font-display text-sm leading-tight">
                      {disease.name}
                    </h3>
                    <p className="font-editorial text-[11px] uppercase tracking-[0.14em] text-[#7C786B] group-hover:text-[#D4D0B8] mt-1">
                      {disease.category}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Quick Guide */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-6">
              <Search className="h-5 w-5 text-[#1A1A14] mb-4" strokeWidth={1.5} />
              <h3 className="font-display text-lg text-[#1A1A14] mb-2">
                {t('search_anything')}
              </h3>
              <p className="font-editorial text-sm text-[#7C786B] leading-relaxed">
                {t('search_anything_desc')}
              </p>
            </Card>
            <Card className="p-6">
              <ShieldCheck
                className="h-5 w-5 text-[#1A1A14] mb-4"
                strokeWidth={1.5}
              />
              <h3 className="font-display text-lg text-[#1A1A14] mb-2">
                {t('prevention_first')}
              </h3>
              <p className="font-editorial text-sm text-[#7C786B] leading-relaxed">
                {t('prevention_first_desc')}
              </p>
            </Card>
            <Card className="p-6">
              <Info className="h-5 w-5 text-[#1A1A14] mb-4" strokeWidth={1.5} />
              <h3 className="font-display text-lg text-[#1A1A14] mb-2">
                {t('detailed_causes')}
              </h3>
              <p className="font-editorial text-sm text-[#7C786B] leading-relaxed">
                {t('detailed_causes_desc')}
              </p>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
