'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F5F2] p-4 text-center">
      <div className="h-24 w-24 bg-[#FDF0E8] rounded-3xl flex items-center justify-center mb-8">
        <span className="text-5xl">🧐</span>
      </div>
      <h1 className="text-4xl font-bold text-[#1A1714] mb-4">Page Not Found</h1>
      <p className="text-[#6B6560] max-w-md mb-10">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>
      <Link href="/">
        <Button className="bg-[#E8660A] hover:bg-[#D45D09] text-white px-8 h-12 rounded-xl text-lg font-semibold">
          Back to Dashboard
        </Button>
      </Link>
    </div>
  )
}
