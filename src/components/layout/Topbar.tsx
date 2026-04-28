'use client'

import { Bell, Search, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useAppStore } from '@/stores/useAppStore'
import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'

export default function Topbar() {
  const { searchQuery, setSearchQuery } = useAppStore()
  const [inputValue, setInputValue] = useState(searchQuery)
  const pathname = usePathname()
  const router = useRouter()

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(inputValue)
    }, 300)
    return () => clearTimeout(timer)
  }, [inputValue, setSearchQuery])

  // Sync with store (in case search is cleared elsewhere)
  useEffect(() => {
    setInputValue(searchQuery)
  }, [searchQuery])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && pathname !== '/') {
      router.push('/')
    }
  }

  return (
    <header className="h-[58px] flex items-center justify-between px-6 bg-white border-b border-[#E2DDD8]">
      <div className="w-full max-w-md hidden md:block">
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-[#9B9590]" />
          <Input 
            placeholder="Search products, bills..." 
            className="pl-8 bg-[#F7F5F2] border-none focus-visible:ring-1 focus-visible:ring-[#E8660A]" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>

      <div className="flex items-center gap-4 ml-auto">
        <button className="relative p-2 text-[#6B6560] hover:bg-[#F7F5F2] rounded-full transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 bg-[#C0392B] rounded-full border-2 border-white"></span>
        </button>
        <div className="h-8 w-8 rounded-full bg-[#FDF0E8] border border-[#F5C49A] flex items-center justify-center text-[#E8660A]">
          <User className="h-5 w-5" />
        </div>
      </div>
    </header>
  )
}
