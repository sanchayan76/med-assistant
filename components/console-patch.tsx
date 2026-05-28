'use client'

import { useEffect } from 'react'

export function ConsolePatch() {
  useEffect(() => {
    // Suppress Recharts defaultProps warning
    const originalConsoleError = console.error
    console.error = (...args) => {
      if (typeof args[0] === 'string' && args[0].includes('defaultProps will be removed from function components')) {
        return
      }
      originalConsoleError(...args)
    }

    // Suppress other common Recharts warnings
    const originalConsoleWarn = console.warn
    console.warn = (...args) => {
      if (typeof args[0] === 'string' && (
        args[0].includes('ResponsiveContainer') || 
        args[0].includes('defaultProps')
      )) {
        return
      }
      originalConsoleWarn(...args)
    }
  }, [])

  return null
}
