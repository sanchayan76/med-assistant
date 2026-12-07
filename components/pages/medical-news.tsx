'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Globe,
  ExternalLink,
  Clock,
  Newspaper,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

interface NewsItem {
  title: string
  link: string
  pubDate: string
  source: string
  description: string
  imageUrl?: string
}

export function MedicalNews() {
  const { language, t } = useLanguage()
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchNews = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(
        `/api/medical-news?language=${encodeURIComponent(language)}`
      )
      const data = await response.json()
      if (response.ok) {
        setNews(data.news)
      } else {
        setError(data.error || 'Failed to fetch news')
      }
    } catch (err) {
      setError('Error connecting to backend')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNews()
  }, [language])

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-[#1A1A14]/40 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 font-editorial text-xs uppercase tracking-[0.2em] text-[#7C786B] mb-3">
            <Globe className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
            <span>Global Broadsheet · Folio VI</span>
          </div>
          <h1
            className="font-display text-[#1A1A14] leading-tight"
            style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.5rem)' }}
          >
            {t('medical_news')}
          </h1>
          <p className="mt-2 font-display italic uppercase text-xs sm:text-sm tracking-[0.16em] text-[#7C786B]">
            {t('medical_news_subtitle')}
          </p>
        </div>
        <Button
          onClick={fetchNews}
          disabled={loading}
          variant="outline"
          className="w-full md:w-fit gap-2"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          <span>{t('refresh_feed')}</span>
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 border border-[#1A1A14]/40 bg-[#D4D0B8]/50">
          <Loader2 className="h-8 w-8 animate-spin text-[#1A1A14]" />
          <p className="font-editorial text-xs uppercase tracking-[0.2em] text-[#7C786B]">
            {t('fetching_news')}
          </p>
        </div>
      ) : error ? (
        <Card className="p-8 md:p-12 text-center bg-[#E4E0C8]">
          <div className="inline-flex h-12 w-12 items-center justify-center border border-[#1A1A14]/60 text-[#1A1A14] mb-4">
            <Newspaper className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <h2 className="font-display text-xl text-[#1A1A14] mb-2">
            {t('failed_load_feed')}
          </h2>
          <p className="font-editorial text-sm text-[#7C786B] mb-6 max-w-md mx-auto">
            {error}
          </p>
          <Button onClick={fetchNews}>{t('refresh_feed')}</Button>
        </Card>
      ) : (
        <div className="space-y-6">
          {news.map((item, index) => (
            <Card
              key={index}
              className="overflow-hidden flex flex-col md:flex-row transition-colors hover:border-[#1A1A14]"
            >
              {item.imageUrl && (
                <div className="w-full md:w-1/4 h-48 md:h-auto overflow-hidden border-b md:border-b-0 md:border-r border-[#1A1A14]/40 bg-[#E4E0C8]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover archival-sculpture"
                    onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                      ;(e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                </div>
              )}
              <div className="p-6 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3 font-editorial text-[11px] uppercase tracking-[0.16em] text-[#7C786B]">
                    <span>
                      Dispatch No. {String(index + 1).padStart(2, '0')} · {item.source}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3 w-3" />
                      {item.pubDate}
                    </span>
                  </div>

                  <h2 className="font-display text-xl md:text-2xl text-[#1A1A14] mb-3 leading-snug">
                    {item.title}
                  </h2>

                  <p className="font-editorial text-sm text-[#1A1A14]/80 mb-5 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-end pt-4 border-t border-[#1A1A14]/30">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-display italic text-xs uppercase tracking-[0.14em] text-[#1A1A14] underline underline-offset-4 hover:text-[#938B66] transition-colors"
                  >
                    <span>{t('explore_article')}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="text-center pt-6 border-t border-[#1A1A14]/40">
        <p className="font-editorial text-xs uppercase tracking-[0.18em] text-[#7C786B]">
          {t('news_powered_by')}{' '}
          <span className="text-[#1A1A14]">Google News</span>
        </p>
      </div>
    </div>
  )
}
