'use client'

import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Navbar, FourPointStar } from '@/components/navbar'
import { Sidebar } from '@/components/sidebar'
import { Dashboard } from '@/components/pages/dashboard'
import { SymptomAssessment } from '@/components/pages/symptom-assessment'
import { PrescriptionDecoder } from '@/components/pages/prescription-decoder'
import { UnifiedAssistant } from '@/components/pages/unified-assistant'
import { MedicalNews } from '@/components/pages/medical-news'
import { DiseaseEncyclopedia } from '@/components/pages/disease-encyclopedia'
import { DrugEncyclopedia } from '@/components/pages/drug-encyclopedia'
import { TherapySession } from '@/components/pages/therapy-session'

export default function Page() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const pageLabels: Record<string, string> = {
    symptom: '01 · Symptom Assessment',
    report: '02 · Report Assistant',
    encyclopedia: '03 · Medical Encyclopedia',
    drugs: '04 · Drug Guide',
    prescription: '05 · Prescription Decoder',
    news: '06 · Medical News',
    therapy: '07 · Therapy Session',
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onPageChange={setCurrentPage} />
      case 'symptom':
        return <SymptomAssessment />
      case 'blood':
      case 'report':
      case 'chat':
        return <UnifiedAssistant />
      case 'prescription':
        return <PrescriptionDecoder />
      case 'news':
        return <MedicalNews />
      case 'encyclopedia':
        return <DiseaseEncyclopedia />
      case 'drugs':
        return <DrugEncyclopedia />
      case 'therapy':
        return <TherapySession />
      default:
        return <Dashboard onPageChange={setCurrentPage} />
    }
  }

  return (
    <div className="min-h-screen bg-[#E4E0C8] text-[#1A1A14] p-4 md:p-6">
      {/* Outer 1px Ink Border Frame inset 16-24px from viewport edges */}
      <div className="relative min-h-[calc(100vh-2rem)] md:min-h-[calc(100vh-3rem)] border border-[#1A1A14]/60 flex flex-col">
        {/* Vertical Rotated Edge Labels */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute left-1.5 md:left-2.5 bottom-6 z-30 flex flex-col items-center gap-3 text-[#1A1A14]/75"
        >
          <span className="edge-label-left font-display italic text-[9px] md:text-[10px] uppercase tracking-[0.22em]">
            For a Healthier Tomorrow
          </span>
          <span className="h-6 w-px bg-[#1A1A14]/40" />
          <FourPointStar className="h-3 w-3 text-[#1A1A14]" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute right-1.5 md:right-2.5 bottom-6 z-30 flex flex-col items-center gap-3 text-[#1A1A14]/75"
        >
          <span className="edge-label-right font-display italic text-[9px] md:text-[10px] uppercase tracking-[0.22em]">
            Powered by Intelligence
          </span>
          <span className="h-6 w-px bg-[#1A1A14]/40" />
          <FourPointStar className="h-3 w-3 text-[#1A1A14]" />
        </div>

        {/* Minimal Specimen Header */}
        <Navbar
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        {/* Mobile Drawer */}
        <Sidebar
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col">
          {currentPage !== 'dashboard' && (
            <div className="border-b border-[#1A1A14]/30 px-6 md:px-12 py-3 flex flex-wrap items-center justify-between gap-4 bg-[#D4D0B8]/50">
              <button
                type="button"
                onClick={() => setCurrentPage('dashboard')}
                className="inline-flex items-center gap-2 font-editorial text-xs uppercase tracking-[0.16em] text-[#1A1A14] hover:text-[#938B66] underline underline-offset-4 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Return to Specimen Index</span>
              </button>
              <span className="font-display italic text-xs uppercase tracking-[0.16em] text-[#7C786B]">
                {pageLabels[currentPage] || 'VIRA Archive'}
              </span>
            </div>
          )}

          <div
            className={
              currentPage === 'dashboard'
                ? 'flex-1'
                : 'flex-1 px-6 sm:px-8 md:px-14 py-8 md:py-12'
            }
          >
            {renderPage()}
          </div>
        </main>

        {/* Quiet Editorial Colophon Footer */}
        <footer className="border-t border-[#1A1A14]/60 px-6 md:px-12 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-editorial uppercase tracking-[0.16em] text-[#7C786B]">
          <span>VIRA · Virtual Intelligent Report Assistant</span>
          <span>Educational Healthcare Archive · Consult a Qualified Physician</span>
        </footer>
      </div>
    </div>
  )
}
