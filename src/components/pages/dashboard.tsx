'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Stethoscope, BarChart3, Pill, MessageSquare, Globe, BookOpen, FlaskConical, HeartHandshake } from 'lucide-react'
import { useLanguage } from '@/components/language-provider'

export function Dashboard({ onPageChange }: { onPageChange: (page: string) => void }) {
  const { t } = useLanguage()

  const features = [
    {
      id: 'symptom',
      title: t('symptom_assessment'),
      description: 'Describe your symptoms and get AI-powered analysis with insights.',
      icon: Stethoscope,
      gradient: 'from-blue-100 to-blue-50',
      accentColor: 'bg-blue-500',
    },
    {
      id: 'report',
      title: t('unified_assistant'),
      description: 'Upload reports and chat with AI to understand your health data.',
      icon: BarChart3,
      gradient: 'from-teal-100 to-teal-50',
      accentColor: 'bg-accent',
    },
    {
      id: 'encyclopedia',
      title: t('medical_encyclopedia'),
      description: 'Search for any disease to learn about causes, cures, and risks.',
      icon: BookOpen,
      gradient: 'from-indigo-100 to-indigo-50',
      accentColor: 'bg-indigo-500',
    },
    {
      id: 'drugs',
      title: t('drug_guide'),
      description: 'Comprehensive information about medications, uses, and effects.',
      icon: FlaskConical,
      gradient: 'from-orange-100 to-orange-50',
      accentColor: 'bg-orange-500',
    },
    {
      id: 'prescription',
      title: t('prescription_decoder'),
      description: 'Understand your medications and their purposes clearly.',
      icon: Pill,
      gradient: 'from-purple-100 to-purple-50',
      accentColor: 'bg-purple-500',
    },
    {
      id: 'news',
      title: t('medical_news'),
      description: 'Stay updated with the latest medical news and breakthroughs.',
      icon: Globe,
      gradient: 'from-green-100 to-green-50',
      accentColor: 'bg-green-500',
    },
    {
      id: 'therapy',
      title: t('therapy_session'),
      description: t('therapy_subtitle'),
      icon: HeartHandshake,
      gradient: 'from-pink-100 to-pink-50',
      accentColor: 'bg-pink-500',
    },
  ]
  return (
    <div className="space-y-6 md:space-y-8 pb-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground">{t('welcome')}</h1>
        <p className="mt-2 text-base md:text-lg text-muted-foreground">
          {t('subtitle')}
        </p>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-2">
        {features.map((feature) => {
          const Icon = feature.icon

          return (
            <Card
              key={feature.id}
              className={`group overflow-hidden border-0 bg-gradient-to-br ${feature.gradient} shadow-md transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
            >
              <div className="p-6">
                <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg ${feature.accentColor} text-white shadow-md`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mb-2 text-2xl font-semibold text-foreground">{feature.title}</h2>
                <p className="mb-6 text-base text-muted-foreground">{feature.description}</p>
                <Button
                  onClick={() => onPageChange(feature.id)}
                  className="w-full bg-foreground text-background hover:bg-foreground/90"
                >
                  Get Started
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Mission Statement */}
      <Card className="border-0 bg-gradient-to-r from-primary/5 to-accent/5 p-8 shadow-sm">
        <h3 className="mb-3 text-xl font-semibold text-foreground">Our Mission</h3>
        <p className="text-base leading-relaxed text-muted-foreground">
          VSMA empowers you to take control of your health by providing intelligent, AI-assisted insights into your medical information. We make healthcare accessible, understandable, and actionable for everyone, available 24/7 to support your wellness journey.
        </p>
      </Card>
    </div>
  )
}
