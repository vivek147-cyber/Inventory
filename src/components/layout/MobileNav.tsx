// src/components/layout/MobileNav.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  Package, 
  ReceiptText, 
  Bell,
  Plus,
  CircleDollarSign,
} from 'lucide-react'
import { useAppStore } from '@/stores/useAppStore'

export default function MobileNav() {
  const pathname = usePathname()
  const { openRecordSaleModal } = useAppStore()

  const navItems = [
    { name: 'Stock', href: '/inventory', icon: Package },
    { name: 'Bills', href: '/bills', icon: ReceiptText },
    { name: 'Sales', href: '/sales', icon: CircleDollarSign },
    { name: 'Alerts', href: '/alerts', icon: Bell },
  ]

  // Hide nav on onboarding
  if (pathname === '/onboarding') return null

  return (
    <div className="md:hidden fixed bottom-16 left-0 right-0 z-50 pointer-events-none">
      {/* Floating Action Button */}
      <div className="max-w-7xl mx-auto px-6 flex justify-end">
        <button 
          onClick={() => openRecordSaleModal()}
          className="pointer-events-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8660A] text-white shadow-[0_12px_40px_rgba(232,102,10,0.4)] active:scale-95 transition-all border-4 border-white transform translate-y-2"
        >
          <Plus className="h-8 w-8 stroke-[3]" />
        </button>
      </div>

      {/* Navigation Bar */}
      <nav className="pointer-events-auto fixed bottom-0 left-0 right-0 flex items-center justify-around bg-white/80 backdrop-blur-xl border-t border-[#E2DDD8] h-[76px] pb-[safe-area-inset-bottom] z-50 px-4 shadow-[0_-8px_30px_rgba(0,0,0,0.04)]">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full gap-1 transition-all",
                isActive 
                  ? "text-[#E8660A]" 
                  : "text-[#9B9590]"
              )}
            >
              <div className={cn(
                "p-2 rounded-xl transition-all duration-300",
                isActive ? "bg-[#FDF0E8] scale-110 shadow-sm" : "bg-transparent hover:bg-[#F7F5F2]"
              )}>
                <Icon className={cn("h-6 w-6", isActive ? "stroke-[2.5]" : "stroke-[2]")} />
              </div>
              <span className={cn(
                "text-[9px] font-black uppercase tracking-widest",
                isActive ? "opacity-100" : "opacity-60"
              )}>
                {item.name}
              </span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
