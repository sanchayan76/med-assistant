'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Search,
  Pill,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Info,
  ChevronRight,
  FlaskConical,
  Zap,
  ShieldAlert,
  ClipboardList,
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

interface DrugInfo {
  is_valid: boolean
  error_message?: string
  name: string
  classification: string
  risk_score: number
  description: string
  uses: string[]
  mechanism: string
  side_effects: string[]
  precautions: string[]
  interactions: string[]
  dosage: string
}

const commonDrugs = [
  { name: 'Paracetamol', category: 'Analgesic', icon: Pill },
  { name: 'Amoxicillin', category: 'Antibiotic', icon: FlaskConical },
  { name: 'Metformin', category: 'Antidiabetic', icon: Zap },
  { name: 'Atorvastatin', category: 'Cholesterol', icon: ShieldCheck },
  { name: 'Lisinopril', category: 'Blood Pressure', icon: ShieldAlert },
  { name: 'Omeprazole', category: 'Antacid', icon: ClipboardList },
]

export function DrugEncyclopedia() {
  const { language } = useLanguage()
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<DrugInfo | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async (drugName: string) => {
    if (!drugName.trim()) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/drug-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drug: drugName,
          language: language,
        }),
      })

      const data = await response.json()
      if (response.ok) {
        if (data.is_valid === false) {
          setError(data.error_message || 'Not a known drug')
          setResult(null)
        } else {
          setResult(data)
        }
      } else {
        setError(data.error || 'Failed to fetch information')
      }
    } catch (err) {
      setError('Error connecting to medical database')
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
          <FlaskConical className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
          <span>Pharmacopoeia · Folio IV</span>
        </div>
        <h1
          className="font-display text-[#1A1A14] leading-tight"
          style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)' }}
        >
          Drug Encyclopedia
        </h1>
        <p className="font-display italic uppercase text-xs sm:text-sm tracking-[0.16em] text-[#7C786B] max-w-2xl mx-auto">
          Look up medicines and drugs to understand their uses, side effects, and how they work in the body.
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
            placeholder="Search for a drug (e.g., Aspirin, Ibuprofen, Metformin)..."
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
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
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
            <span>Back to Encyclopedia</span>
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
                      Risk / Intensity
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
                  Primary Uses
                </h3>
                <ul className="space-y-2 font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.uses.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#938B66] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3 border-b border-[#1A1A14]/25 pb-6">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <Zap className="h-4 w-4 text-[#938B66]" strokeWidth={1.5} />
                  Mechanism of Action
                </h3>
                <p className="font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.mechanism}
                </p>
              </section>

              <section className="space-y-3 border-b border-[#1A1A14]/25 pb-6">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <AlertCircle
                    className="h-4 w-4 text-[#938B66]"
                    strokeWidth={1.5}
                  />
                  Side Effects
                </h3>
                <ul className="space-y-2 font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.side_effects.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#938B66] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3 border-b border-[#1A1A14]/25 pb-6">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <ShieldAlert
                    className="h-4 w-4 text-[#938B66]"
                    strokeWidth={1.5}
                  />
                  Precautions
                </h3>
                <ul className="space-y-2 font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.precautions.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#938B66] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <FlaskConical
                    className="h-4 w-4 text-[#938B66]"
                    strokeWidth={1.5}
                  />
                  Interactions
                </h3>
                <ul className="space-y-2 font-editorial text-sm leading-relaxed text-[#1A1A14]/85">
                  {result.interactions.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#938B66] mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="flex items-center gap-2 font-display italic text-xl text-[#1A1A14]">
                  <ClipboardList
                    className="h-4 w-4 text-[#938B66]"
                    strokeWidth={1.5}
                  />
                  General Dosage Info
                </h3>
                <p className="font-editorial text-sm leading-relaxed italic text-[#1A1A14]/85">
                  {result.dosage}
                </p>
              </section>
            </div>

            <div className="bg-[#D4D0B8] p-4 text-center border-t border-[#1A1A14]/40">
              <p className="font-editorial text-xs uppercase tracking-[0.14em] text-[#7C786B]">
                Disclaimer: This information is AI-generated and for educational purposes only. Always consult a medical professional before taking any medication.
              </p>
            </div>
          </Card>
        </div>
      ) : (
        <div className="space-y-10">
          <div className="flex items-center gap-4">
            <h2 className="font-display italic text-2xl text-[#1A1A14] whitespace-nowrap">
              Common Medications
            </h2>
            <div className="h-px flex-1 bg-[#1A1A14]/40" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {commonDrugs.map((drug) => {
              const Icon = drug.icon
              return (
                <button
                  key={drug.name}
                  type="button"
                  onClick={() => handleSearch(drug.name)}
                  className="group p-5 bg-[#D4D0B8] border border-[#1A1A14]/60 hover:bg-[#1A1A14] hover:text-[#E4E0C8] transition-colors text-center flex flex-col items-center gap-3"
                >
                  <Icon
                    className="h-5 w-5 text-[#1A1A14] group-hover:text-[#E4E0C8]"
                    strokeWidth={1.5}
                  />
                  <div>
                    <h3 className="font-display text-sm leading-tight">
                      {drug.name}
                    </h3>
                    <p className="font-editorial text-[11px] uppercase tracking-[0.14em] text-[#7C786B] group-hover:text-[#D4D0B8] mt-1">
                      {drug.category}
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
                Detailed Lookup
              </h3>
              <p className="font-editorial text-sm text-[#7C786B] leading-relaxed">
                Search for any medicine to see its chemical background and clinical uses.
              </p>
            </Card>
            <Card className="p-6">
              <ShieldAlert
                className="h-5 w-5 text-[#1A1A14] mb-4"
                strokeWidth={1.5}
              />
              <h3 className="font-display text-lg text-[#1A1A14] mb-2">
                Safety Warnings
              </h3>
              <p className="font-editorial text-sm text-[#7C786B] leading-relaxed">
                Check important side effects and drug interactions before use.
              </p>
            </Card>
            <Card className="p-6">
              <Zap className="h-5 w-5 text-[#1A1A14] mb-4" strokeWidth={1.5} />
              <h3 className="font-display text-lg text-[#1A1A14] mb-2">
                How it Works
              </h3>
              <p className="font-editorial text-sm text-[#7C786B] leading-relaxed">
                Understand the biological mechanism of how each drug helps your condition.
              </p>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
