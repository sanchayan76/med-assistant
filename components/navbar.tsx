'use client'

import { Activity, Key, Languages, Menu } from 'lucide-react'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { useLanguage, Language } from '@/components/language-provider'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function Navbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const [apiKey, setApiKey] = useState('')
  const [showKeyInput, setShowKeyInput] = useState(false)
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

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key')
    if (savedKey) setApiKey(savedKey)
  }, [])

  const saveApiKey = () => {
    localStorage.setItem('gemini_api_key', apiKey)
    setShowKeyInput(false)
  }

  return (
    <nav className="h-16 border-b border-border bg-card shadow-sm flex-shrink-0 z-40">
      <div className="flex h-full items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2 md:gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground flex-shrink-0">
            <Activity className="h-5 w-5" />
          </div>
          <h1 className="text-lg md:text-xl font-semibold text-foreground truncate max-w-[150px] md:max-w-none">
            VIRA
          </h1>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1 md:gap-2 px-2 md:px-3">
                <Languages className="h-4 w-4" />
                <span className="capitalize hidden sm:inline">{language}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-[300px] overflow-y-auto">
              {languages.map((lang) => (
                <DropdownMenuItem 
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={language === lang.code ? 'bg-primary/10' : ''}
                >
                  {lang.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {showKeyInput ? (
            <div className="flex items-center gap-2 fixed inset-x-0 top-16 bg-card p-4 border-b md:relative md:inset-auto md:top-auto md:bg-transparent md:p-0 md:border-0 z-50">
              <input
                type="password"
                placeholder="Enter Gemini API Key"
                value={apiKey}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setApiKey(e.target.value)}
                className="flex-1 md:w-auto rounded-lg border border-border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <Button size="sm" onClick={saveApiKey}>Save</Button>
            </div>
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowKeyInput(true)}
              className="text-muted-foreground hover:text-foreground p-2 md:px-3"
            >
              <Key className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">{apiKey ? 'Update API Key' : 'Set API Key'}</span>
            </Button>
          )}
        </div>
      </div>
    </nav>
  )
}
