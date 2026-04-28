// src/app/(app)/error.tsx
'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react'

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('App Runtime Error:', error)
  }, [error])

  return (
    <div className="flex-1 min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="relative mb-8">
        <div className="h-24 w-24 bg-red-50 rounded-3xl flex items-center justify-center animate-pulse">
          <AlertTriangle className="h-12 w-12 text-red-500" />
        </div>
        <div className="absolute -bottom-2 -right-2 h-8 w-8 bg-white rounded-full shadow-lg flex items-center justify-center">
          <span className="text-lg">🛠️</span>
        </div>
      </div>

      <h1 className="text-3xl font-black text-[#1A1714] mb-3">Something snapped!</h1>
      <p className="text-[#6B6560] max-w-sm mb-10 font-medium">
        An unexpected error occurred while loading this page. Don't worry, your data is safe.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs">
        <Button 
          onClick={() => reset()}
          className="bg-[#E8660A] hover:bg-[#D45D09] text-white h-14 rounded-2xl text-lg font-black shadow-xl shadow-[#E8660A]/20 transition-all active:scale-[0.98] flex-1 gap-2"
        >
          <RefreshCcw className="h-5 w-5" />
          Try Again
        </Button>
        <Button 
          variant="outline"
          onClick={() => window.location.href = '/inventory'}
          className="border-2 border-[#E2DDD8] hover:bg-white h-14 rounded-2xl text-lg font-black text-[#6B6560] transition-all flex-1 gap-2"
        >
          <Home className="h-5 w-5" />
          Go Home
        </Button>
      </div>

      <div className="mt-12 p-4 rounded-xl bg-[#F7F5F2] border border-[#E2DDD8] max-w-md overflow-hidden">
        <p className="text-[10px] font-black uppercase tracking-widest text-[#9B9590] mb-2">Technical Details</p>
        <p className="text-[10px] font-mono text-[#6B6560] break-all opacity-70">
          {error.message || 'Unknown Error'} {error.digest && `(ID: ${error.digest})`}
        </p>
      </div>
    </div>
  )
}
