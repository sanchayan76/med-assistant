'use client'

import {
  Stethoscope,
  BarChart3,
  Pill,
  Globe,
  BookOpen,
  FlaskConical,
  HeartHandshake,
  ArrowRight,
  ShieldCheck,
  Zap,
  HeartPulse,
} from 'lucide-react'
import { useLanguage } from '@/components/language-provider'
import { FourPointStar } from '@/components/navbar'

export function Dashboard({ onPageChange }: { onPageChange: (page: string) => void }) {
  const { t } = useLanguage()

  const features = [
    {
      id: 'symptom',
      folio: 'I',
      title: t('symptom_assessment'),
      subtitle: 'Clinical Intake & Guidance',
      description: 'Describe your symptoms and get AI-powered analysis with insights.',
      icon: Stethoscope,
    },
    {
      id: 'report',
      folio: 'II',
      title: t('unified_assistant'),
      subtitle: 'Laboratory Document Inquiry',
      description: 'Upload reports and chat with AI to understand your health data.',
      icon: BarChart3,
    },
    {
      id: 'encyclopedia',
      folio: 'III',
      title: t('medical_encyclopedia'),
      subtitle: 'Pathology & Conditions Compendium',
      description: 'Search for any disease to learn about causes, cures, and risks.',
      icon: BookOpen,
    },
    {
      id: 'drugs',
      folio: 'IV',
      title: t('drug_guide'),
      subtitle: 'Materia Medica & Pharmacology',
      description: 'Comprehensive information about medications, uses, and effects.',
      icon: FlaskConical,
    },
    {
      id: 'prescription',
      folio: 'V',
      title: t('prescription_decoder'),
      subtitle: 'Dosage & Regimen Translation',
      description: 'Understand your medications and their purposes clearly.',
      icon: Pill,
    },
    {
      id: 'news',
      folio: 'VI',
      title: t('medical_news'),
      subtitle: 'Global Dispatches & Research',
      description: 'Stay updated with the latest medical news and breakthroughs.',
      icon: Globe,
    },
    {
      id: 'therapy',
      folio: 'VII',
      title: t('therapy_session'),
      subtitle: 'Reflective Companion & Mood Notes',
      description: t('therapy_subtitle'),
      icon: HeartHandshake,
    },
  ]

  const scrollToCatalog = () => {
    const el = document.getElementById('specimen-catalog')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="flex flex-col">
      {/* =====================================================================
          HERO SECTION — Classical Display Blackletter Font Specimen Poster
          ===================================================================== */}
      <section className="relative min-h-[calc(100vh-7.5rem)] flex flex-col justify-between overflow-hidden px-6 sm:px-10 md:px-14 pt-8 pb-8">
        {/* Background Classical Apollo Sculpture (blended into cream paper, letters overlap it) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-6%] sm:right-[2%] lg:right-[6%] top-2 sm:top-4 w-[78%] sm:w-[56%] lg:w-[46%] max-w-[580px] z-0 opacity-90"
        >
          <img
            src="/images/hero-apollo.jpg"
            alt="Classical marble sculpture"
            className="w-full h-auto object-contain archival-sculpture select-none"
          />
        </div>

        {/* Classical Temple Ruins & Draped Sculpture in Lower-Left */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute left-4 lg:left-8 bottom-0 w-[340px] lg:w-[420px] z-0 opacity-85"
        >
          <img
            src="/images/temple-ruins.jpg"
            alt="Classical temple colonnade and reclining marble figure"
            className="w-full h-auto object-contain archival-sculpture select-none"
          />
        </div>

        {/* Main Hero Foreground Composition */}
        <div className="relative z-10 max-w-6xl w-full mx-auto flex-1 flex flex-col justify-between gap-10">
          {/* Top-Left / Overlapping Display Specimen Block */}
          <div className="max-w-3xl pt-2 md:pt-6">
            {/* Decorative Hairline Rule with 4-Point Star */}
            <div className="flex items-center gap-4 max-w-md mb-2">
              <span className="flex-1 h-px bg-[#1A1A14]/60" />
              <FourPointStar className="h-5 w-5 text-[#1A1A14]" />
              <span className="flex-1 h-px bg-[#1A1A14]/60" />
            </div>

            {/* Huge Overlapping Display Headline with Blackletter Initial */}
            <h1
              className="leading-[0.88] text-[#1A1A14] select-none mb-5"
              style={{ fontSize: 'clamp(4.25rem, 13vw, 10.5rem)' }}
            >
              <span className="font-blackletter font-bold tracking-tight inline-block mr-[0.02em]">
                V
              </span>
              <span className="font-display font-medium tracking-[0.04em]">
                IRA
              </span>
            </h1>

            {/* Italic UPPERCASE Subtitle with ~0.2em letter-spacing */}
            <p className="font-display italic uppercase text-[#1A1A14] text-base sm:text-xl md:text-2xl tracking-[0.2em] leading-snug max-w-xl mb-5">
              {t('subtitle').split('.')[0]}
            </p>

            {/* Tiny Centered/Left 3-Line Uppercase Caption Paragraph */}
            <p className="font-editorial uppercase text-[#7C786B] text-[11px] sm:text-xs tracking-[0.2em] leading-[1.9] max-w-md mb-8">
              Get insights, understand symptoms,
              <br />
              and access trusted medical information
              <br />
              — all in one place.
            </p>

            {/* Primary CTA + Secondary Editorial Link */}
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onPageChange('report')}
                className="btn-specimen inline-flex items-center gap-3 px-7 py-3.5 text-xs sm:text-sm"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={scrollToCatalog}
                className="font-display italic text-sm tracking-[0.08em] text-[#1A1A14] underline underline-offset-4 hover:text-[#938B66] transition-colors"
              >
                Explore Clinical Index
              </button>
            </div>
          </div>

          {/* Middle/Lower Row: Stacked Repeated-Word Accent + 3 Editorial Pillars */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pt-6">
            {/* Spacer for lower-left temple artwork on desktop */}
            <div className="hidden lg:block lg:col-span-5" />

            {/* Right Column: Stacked "WONDER" x3 Accent + 3 Pillars */}
            <div className="lg:col-span-7 flex flex-col items-start lg:items-end gap-8">
              {/* Secondary Hero Accent: Stacked Repeated Word with Gold Accent Letters */}
              <div
                aria-hidden="true"
                className="select-none leading-[0.86] text-left lg:text-right pr-0 sm:pr-4"
                style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4.75rem)' }}
              >
                {[0, 1, 2].map((row) => (
                  <div key={row} className="tracking-[0.04em]">
                    <span className="font-blackletter text-[#1A1A14]">W</span>
                    <span className="font-display text-[#1A1A14]">ON</span>
                    <span className="font-display text-[#938B66]">DER</span>
                  </div>
                ))}
              </div>

              {/* Three Editorial Pillars */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-3 border-t border-[#1A1A14]/40 pt-5 gap-6 sm:gap-0 bg-[#E4E0C8]/75 sm:bg-transparent">
                <div className="sm:pr-5 sm:border-r sm:border-[#1A1A14]/40 flex flex-col items-start sm:items-center text-left sm:text-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
                  <div className="font-cormorant font-light text-base leading-tight text-[#1A1A14]">
                    <div>Trusted</div>
                    <div>Information</div>
                  </div>
                </div>

                <div className="sm:px-5 sm:border-r sm:border-[#1A1A14]/40 flex flex-col items-start sm:items-center text-left sm:text-center gap-2">
                  <Zap className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
                  <div className="font-cormorant font-light text-base leading-tight text-[#1A1A14]">
                    <div>Instant</div>
                    <div>Assistance</div>
                  </div>
                </div>

                <div className="sm:pl-5 flex flex-col items-start sm:items-center text-left sm:text-center gap-2">
                  <HeartPulse className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
                  <div className="font-cormorant font-light text-base leading-tight text-[#1A1A14]">
                    <div>Your Health,</div>
                    <div>Our Priority</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          EDITORIAL MUSEUM-CATALOG CLINICAL INDEX (All 7 Existing Modules)
          ===================================================================== */}
      <section
        id="specimen-catalog"
        className="border-t border-[#1A1A14]/60 px-6 sm:px-10 md:px-14 py-14 md:py-20"
      >
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#1A1A14]/40">
          <div>
            <p className="font-editorial uppercase text-[11px] tracking-[0.22em] text-[#7C786B] mb-2">
              Catalogue of Diagnostic &amp; Reference Instruments
            </p>
            <h2
              className="font-display text-[#1A1A14] leading-tight text-balance"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
            >
              {t('welcome')}
            </h2>
          </div>
          <p className="font-display italic uppercase text-xs tracking-[0.16em] text-[#7C786B] max-w-sm">
            {t('subtitle')}
          </p>
        </div>

        {/* Asymmetrical Museum Grid: Tall Narrow Sculpture Strip + Editorial Service Plates */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-12 items-start">
          {/* Left Narrow Classical Winged Sculpture Strip with Single Rounded Accent Corner */}
          <div className="lg:col-span-4 space-y-6">
            <div className="border border-[#1A1A14]/60 p-3 bg-[#D4D0B8]">
              <div className="overflow-hidden rounded-tr-[3.5rem] border border-[#1A1A14]/40">
                <img
                  src="/images/winged-statue.jpg"
                  alt="Classical marble winged sculpture detail"
                  className="w-full h-[380px] object-cover archival-sculpture"
                />
              </div>
              <div className="pt-3 flex items-center justify-between text-[11px] font-editorial uppercase tracking-[0.16em] text-[#7C786B]">
                <span>Fig. I · Winged Guardian</span>
                <span>Archival Plate</span>
              </div>
            </div>

            {/* Our Mission Curatorial Statement */}
            <div className="border border-[#1A1A14]/60 bg-[#D4D0B8] p-7">
              <p className="font-editorial uppercase text-[10px] tracking-[0.22em] text-[#7C786B] mb-3">
                Curatorial Note · Our Mission
              </p>
              <h3 className="font-display italic text-2xl text-[#1A1A14] mb-4">
                Clarity in Every Record
              </h3>
              <p className="font-editorial text-sm uppercase tracking-[0.1em] leading-[1.85] text-[#1A1A14]/85">
                VIRA empowers you to take control of your health by providing intelligent,
                AI-assisted insights into your medical information. We make healthcare
                accessible, understandable, and actionable for everyone, available 24/7 to
                support your wellness journey.
              </p>
            </div>
          </div>

          {/* Right Column: All 7 Clinical Modules as Museum Specimen Plates */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <article
                  key={feature.id}
                  className="border border-[#1A1A14]/60 bg-[#D4D0B8] p-7 flex flex-col justify-between gap-6 transition-colors hover:border-[#1A1A14]"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[#1A1A14]/30 pb-3 mb-5">
                      <span className="font-display italic text-xs uppercase tracking-[0.18em] text-[#7C786B]">
                        Plate {feature.folio} · {feature.subtitle}
                      </span>
                      <Icon className="h-4 w-4 text-[#1A1A14]" strokeWidth={1.5} />
                    </div>

                    <h3 className="font-display text-2xl text-[#1A1A14] mb-3 text-balance">
                      {feature.title}
                    </h3>
                    <p className="font-editorial text-sm leading-relaxed text-[#7C786B]">
                      {feature.description}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onPageChange(feature.id)}
                      className="btn-specimen w-full inline-flex items-center justify-between px-5 py-3 text-xs"
                    >
                      <span>Open Module</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
