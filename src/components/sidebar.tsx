'use client'

import { LayoutDashboard, Stethoscope, FileText, Pill, MessageSquare, Zap, Globe, BookOpen, FlaskConical, HeartHandshake, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/components/language-provider'

interface SidebarProps {
  currentPage: string
  onPageChange: (page: string) => void
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ currentPage, onPageChange, isOpen, onClose }: SidebarProps) {
  const { t } = useLanguage()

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
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar-background border-r border-border transition-transform duration-300 transform md:relative md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between p-4 md:hidden border-b">
          <span className="font-semibold">Menu</span>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <nav className="space-y-2 p-4">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPage === item.id

            return (
              <Button
                key={item.id}
                onClick={() => {
                  onPageChange(item.id)
                  if (onClose) onClose()
                }}
                variant="ghost"
                className={cn(
                  'w-full justify-start gap-3 px-4 py-2.5 text-base font-medium',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-sidebar-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </Button>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
