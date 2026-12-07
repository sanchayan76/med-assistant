'use client'

import {
  LayoutDashboard,
  Stethoscope,
  FileText,
  Pill,
  Globe,
  BookOpen,
  FlaskConical,
  HeartHandshake,
  Languages,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLanguage, Language } from '@/components/language-provider'

interface SidebarProps {
  currentPage: string
  onPageChange: (page: string) => void
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({
  currentPage,
  onPageChange,
  isOpen,
  onClose,
}: SidebarProps) {
  const { language, setLanguage, t } = useLanguage()

  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'symptom', label: t('symptom_assessment'), icon: Stethoscope },
    { id: 'report', label: t('unified_assistant'), icon: FileText },
    { id: 'prescription', label: t('prescription_decoder'), icon: Pill },
    { id: 'news', label: t('medical_news'), icon: Globe },
    { id: 'encyclopedia', label: t('medical_encyclopedia'), icon: BookOpen },
    { id: 'drugs', label: t('drug_guide'), icon: FlaskConical },
    { id: 'therapy', label: t('therapy_session'), icon: HeartHandshake },
  ]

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

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-[#1A1A14]/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-[#E4E0C8] border-r border-[#1A1A14]/60 flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1A1A14]/60">
          <span className="font-display italic uppercase tracking-[0.18em] text-sm text-[#1A1A14]">
            Index &amp; Services
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center border border-[#1A1A14]/60 text-[#1A1A14] hover:bg-[#1A1A14] hover:text-[#E4E0C8] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {menuItems.map((item, idx) => {
            const Icon = item.icon
            const isActive = currentPage === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onPageChange(item.id)
                  if (onClose) onClose()
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-3 text-left border-b border-[#1A1A14]/20 font-editorial text-xs uppercase tracking-[0.14em] transition-colors',
                  isActive
                    ? 'bg-[#1A1A14] text-[#E4E0C8]'
                    : 'text-[#1A1A14] hover:bg-[#D4D0B8]'
                )}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="text-[10px] opacity-60 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="p-4 border-t border-[#1A1A14]/60 bg-[#D4D0B8]">
          <label
            htmlFor="mobile-language-select"
            className="flex items-center gap-2 font-editorial text-[11px] uppercase tracking-[0.16em] text-[#7C786B] mb-2"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>Language</span>
          </label>
          <select
            id="mobile-language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="w-full bg-transparent border-0 border-b border-[#1A1A14]/60 py-1.5 font-editorial text-xs uppercase tracking-[0.1em] text-[#1A1A14] focus:outline-none focus:border-[#1A1A14]"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-[#E4E0C8]">
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </aside>
    </div>
  )
}
