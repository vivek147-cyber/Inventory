'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F5F2] p-4 text-center">
      <div className="h-24 w-24 bg-red-50 rounded-3xl flex items-center justify-center mb-8">
        <span className="text-5xl">⚠️</span>
      </div>
      <h1 className="text-4xl font-bold text-[#1A1714] mb-4">Something went wrong!</h1>
      <p className="text-[#6B6560] max-w-md mb-10">
        An unexpected error occurred. We've been notified and are looking into it.
      </p>
      <div className="flex gap-4">
        <Button 
          variant="outline"
          onClick={() => window.location.href = '/'}
          className="border-[#E2DDD8] hover:bg-white px-8 h-12 rounded-xl text-lg font-semibold"
        >
          Go Home
        </Button>
        <Button 
          onClick={() => reset()}
          className="bg-[#E8660A] hover:bg-[#D45D09] text-white px-8 h-12 rounded-xl text-lg font-semibold"
        >
          Try Again
        </Button>
      </div>
    </div>
  )
}
