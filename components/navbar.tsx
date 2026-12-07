'use client'

import { Languages, Menu, ArrowRight, ChevronDown } from 'lucide-react'
import { useLanguage, Language } from '@/components/language-provider'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface NavbarProps {
  currentPage: string
  onPageChange: (page: string) => void
  onMenuClick?: () => void
}

export function FourPointStar({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 0C12.6 7.4 16.6 11.4 24 12C16.6 12.6 12.6 16.6 12 24C11.4 16.6 7.4 12.6 0 12C7.4 11.4 11.4 7.4 12 0Z" />
    </svg>
  )
}

export function Navbar({ currentPage, onPageChange, onMenuClick }: NavbarProps) {
  const { language, setLanguage, t } = useLanguage()

  const languages: { code: Language; name: string }[] = [
    { code: 'english', name: 'English' },
    { code: 'hindi', name: 'हिन्दी (Hindi)' },
    { code: 'gujrati', name: 'ગુજરાતી (Gujarati)' },
    { code: 'tamil', name: 'தமிழ் (Tamil)' },
    { code: 'marathi', name: 'मराठी (Marathi)' },
    { code: 'malayali', name: 'മലയാളം (Malayalam)' },
    { code: 'urdu', name: 'اردو (Urdu)' },
    { code: 'bengoli', name: 'বাংলা (Bengali)' },
    { code: 'panjabi', name: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'german', name: 'Deutsch (German)' },
    { code: 'spanish', name: 'Español (Spanish)' },
    { code: 'korian', name: '한국어 (Korean)' },
    { code: 'chinise', name: '中文 (Chinese)' },
    { code: 'japanise', name: '日本語 (Japanese)' },
  ]

  const primaryLinks = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'report', label: 'Assistant' },
    { id: 'encyclopedia', label: 'Encyclopedia' },
    { id: 'drugs', label: 'Guide' },
  ]

  const moreLinks = [
    { id: 'symptom', label: t('symptom_assessment') },
    { id: 'prescription', label: t('prescription_decoder') },
    { id: 'news', label: t('medical_news') },
    { id: 'therapy', label: t('therapy_session') },
  ]

  const isMoreActive = moreLinks.some((item) => item.id === currentPage)

  return (
    <header className="relative z-40 border-b border-[#1A1A14]/60 bg-[#E4E0C8] px-4 sm:px-6 md:px-10 py-3.5">
      <div className="flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Mark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center border border-[#1A1A14]/60 text-[#1A1A14] hover:bg-[#1A1A14] hover:text-[#E4E0C8] transition-colors"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onPageChange('dashboard')}
            className="flex items-center gap-2.5 text-[#1A1A14] hover:text-[#938B66] transition-colors whitespace-nowrap shrink-0"
          >
            <FourPointStar className="h-4 w-4 text-[#1A1A14]" />
            <span className="font-display text-lg md:text-xl font-semibold tracking-[0.14em] uppercase">
              VIRA
            </span>
          </button>
        </div>

        {/* Zone 2: Minimal Uppercase Small Serif Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 lg:gap-8"
        >
          {primaryLinks.map((item) => {
            const active = currentPage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPageChange(item.id)}
                className={`font-editorial text-xs uppercase tracking-[0.18em] whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
                  active
                    ? 'border-[#1A1A14] text-[#1A1A14]'
                    : 'border-transparent text-[#1A1A14]/80 hover:border-[#1A1A14] hover:text-[#1A1A14]'
                }`}
              >
                {item.label}
              </button>
            )
          })}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={`inline-flex items-center gap-1 font-editorial text-xs uppercase tracking-[0.18em] whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
                  isMoreActive
                    ? 'border-[#1A1A14] text-[#1A1A14]'
                    : 'border-transparent text-[#1A1A14]/80 hover:border-[#1A1A14] hover:text-[#1A1A14]'
                }`}
              >
                <span>More</span>
                <ChevronDown className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center">
              {moreLinks.map((item) => (
                <DropdownMenuItem
                  key={item.id}
                  onClick={() => onPageChange(item.id)}
                  className={currentPage === item.id ? 'bg-[#D4D0B8] font-semibold' : ''}
                >
                  {item.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Select Language"
                className="inline-flex items-center gap-1.5 font-editorial text-xs uppercase tracking-[0.18em] text-[#7C786B] hover:text-[#1A1A14] whitespace-nowrap shrink-0 pb-0.5 border-b border-transparent hover:border-[#1A1A14] transition-colors"
              >
                <Languages className="h-3.5 w-3.5" />
                <span className="capitalize">{language}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-[300px] overflow-y-auto">
              {languages.map((lang) => (
                <DropdownMenuItem
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={language === lang.code ? 'bg-[#D4D0B8] font-semibold' : ''}
                >
                  {lang.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onPageChange('report')}
            className="btn-specimen inline-flex items-center gap-2 px-4 sm:px-5 py-2 text-[11px] sm:text-xs whitespace-nowrap shrink-0"
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  )
}
