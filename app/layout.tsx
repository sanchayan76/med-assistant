import type { Metadata, Viewport } from 'next'
import {
  Playfair_Display,
  Cormorant_Garamond,
  EB_Garamond,
  UnifrakturCook,
} from 'next/font/google'

import './globals.css'
import { LanguageProvider } from '@/components/language-provider'

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
})

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
})

const ebGaramond = EB_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-body',
})

const unifrakturCook = UnifrakturCook({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-blackletter',
})

export const metadata: Metadata = {
  title: 'VIRA — Virtual Intelligent Report Assistant',
  description:
    'AI-powered healthcare dashboard for symptom assessment, report analysis, and health insights',
  openGraph: {
    title: 'VIRA — Virtual Intelligent Report Assistant',
    description:
      'AI-powered healthcare dashboard for symptom assessment, report analysis, and health insights',
  },
  generator: 'v0.app',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} ${cormorantGaramond.variable} ${ebGaramond.variable} ${unifrakturCook.variable}`}
    >
      <body className="font-serif antialiased selection:bg-[#938B66]/30 selection:text-[#1A1A14]">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  )
}
