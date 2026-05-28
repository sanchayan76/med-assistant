'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Globe, ExternalLink, Clock, Newspaper, Loader2, RefreshCw } from 'lucide-react'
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
    const apiKey = localStorage.getItem('gemini_api_key')
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://med-assistant-backend-z5qq.onrender.com'
      const response = await fetch(`${backendUrl}/api/medical-news?language=${language}${apiKey ? `&api_key=${apiKey}` : ''}`)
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
    <div className="space-y-6 md:space-y-8 max-w-5xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-4xl font-bold text-foreground flex items-center gap-3">
            <Globe className="h-8 w-8 md:h-10 md:w-10 text-primary" />
            {t('medical_news')}
          </h1>
          <p className="mt-1 text-sm md:text-lg text-muted-foreground">
            {t('medical_news_subtitle')}
          </p>
        </div>
        <Button 
          onClick={fetchNews} 
          disabled={loading}
          variant="outline" 
          className="w-full md:w-fit gap-2 border-primary text-primary hover:bg-primary/5 rounded-full"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {t('refresh_feed')}
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary/50" />
          <p className="text-muted-foreground animate-pulse font-medium">{t('fetching_news')}</p>
        </div>
      ) : error ? (
        <Card className="p-8 md:p-12 text-center border-dashed border-2 bg-red-50/30 border-red-200">
          <div className="inline-flex h-12 w-12 md:h-16 md:w-16 items-center justify-center rounded-full bg-red-100 text-red-600 mb-4">
            <Newspaper className="h-6 w-6 md:h-8 md:w-8" />
          </div>
          <h2 className="text-lg md:text-xl font-semibold text-red-900 mb-2">{t('failed_load_feed')}</h2>
          <p className="text-sm text-red-600 mb-6 max-w-md mx-auto">{error}</p>
          <Button onClick={fetchNews} className="bg-red-600 hover:bg-red-700">{t('refresh_feed')}</Button>
        </Card>
      ) : (
        <div className="grid gap-6 md:gap-8 md:grid-cols-1 lg:grid-cols-1">
          {news.map((item, index) => (
            <Card 
              key={index} 
              className="group overflow-hidden border-0 bg-white shadow-md hover:shadow-xl transition-all duration-300 border-l-4 border-l-primary/30 hover:border-l-primary flex flex-col md:flex-row"
            >
              {item.imageUrl && (
                <div className="w-full md:w-1/4 h-48 md:h-auto overflow-hidden">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                </div>
              )}
              <div className={`p-4 md:p-6 flex flex-col justify-between flex-1 ${!item.imageUrl ? 'w-full' : ''}`}>
                <div>
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2 md:px-2.5 py-0.5 text-[10px] md:text-xs font-bold text-primary uppercase tracking-wider">
                      {item.source}
                    </span>
                    <div className="flex items-center text-[10px] md:text-xs text-muted-foreground font-medium gap-1 md:gap-1.5">
                      <Clock className="h-3 w-3 md:h-3.5 md:w-3.5" />
                      {item.pubDate}
                    </div>
                  </div>
                  
                  <h2 className="text-lg md:text-xl font-bold text-foreground mb-2 md:mb-3 group-hover:text-primary transition-colors leading-tight line-clamp-2">
                    {item.title}
                  </h2>
                  
                  <p className="text-muted-foreground text-xs md:text-sm mb-4 md:mb-6 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                
                <div className="flex items-center justify-end pt-3 md:pt-4 border-t border-muted/50">
                  <a 
                    href={item.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs md:text-sm font-bold text-primary hover:underline group/link"
                  >
                    {t('explore_article')}
                    <ExternalLink className="h-3.5 w-3.5 md:h-4 md:w-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      
      <div className="text-center pt-8 border-t border-border">
        <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
          {t('news_powered_by')} <span className="font-semibold text-foreground">Google News</span>
        </p>
      </div>
    </div>
  )
}
