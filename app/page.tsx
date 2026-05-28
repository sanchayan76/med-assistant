'use client'

import { useState } from 'react'
import { Navbar } from '@/components/navbar'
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
    <div className="h-screen overflow-hidden bg-background flex flex-col">
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar 
          currentPage={currentPage} 
          onPageChange={setCurrentPage} 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        <main className="flex-1 overflow-hidden relative">
          {currentPage === 'chat' || currentPage === 'report' || currentPage === 'blood' ? (
            <div className="absolute inset-0">
              {renderPage()}
            </div>
          ) : (
            <div className="h-full overflow-y-auto p-4 md:p-8">
              {renderPage()}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
