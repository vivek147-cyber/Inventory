'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { AlertTriangle, RefreshCcw } from 'lucide-react'

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Admin Error:', error)
  }, [error])

  return (
    <div className="min-h-[400px] flex items-center justify-center p-6 bg-[#F7F5F2]">
      <Card className="max-w-md w-full border-red-100 shadow-sm">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-xl font-bold text-[#1A1714]">Admin Dashboard Error</CardTitle>
          <CardDescription>
            Something went wrong while loading the management panel.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-4">
          <p className="text-sm text-[#6B6560] bg-red-50 p-3 rounded-md border border-red-100 break-words font-mono">
            {error.message || 'An unexpected error occurred in the admin module.'}
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 pt-2">
          <Button 
            onClick={() => reset()} 
            className="w-full bg-[#E8660A] hover:bg-[#D45D09] flex items-center justify-center gap-2"
          >
            <RefreshCcw className="h-4 w-4" />
            Try Again
          </Button>
          <a href="/" className="w-full">
            <Button
              variant="ghost"
              className="w-full text-[#6B6560]"
            >
              Back to Shop
            </Button>
          </a>
        </CardFooter>
      </Card>
    </div>
  )
}
