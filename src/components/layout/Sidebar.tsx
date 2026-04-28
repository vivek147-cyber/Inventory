// src/components/layout/Sidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  Package, 
  ReceiptText, 
  Bell, 
  ShieldCheck,
  LogOut,
  Plus,
  CircleDollarSign
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAppStore } from '@/stores/useAppStore'

interface SidebarProps {
  role?: string
  unreadAlerts?: number
}

export default function Sidebar({ role, unreadAlerts = 0 }: SidebarProps) {
  const pathname = usePathname()
  const supabase = createClient()
  const { openAddDeliveryModal, openRecordSaleModal } = useAppStore()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const navItems = [
    { name: 'Inventory', href: '/', icon: Package },
    { name: 'Bills', href: '/bills', icon: ReceiptText },
    { name: 'Sales', href: '/sales', icon: CircleDollarSign },
    { name: 'Alerts', href: '/alerts', icon: Bell, badge: unreadAlerts > 0 ? unreadAlerts : undefined },
  ]

  const adminItems = [
    { name: 'Admin Panel', href: '/admin', icon: ShieldCheck },
  ]

  return (
    <aside className="hidden md:flex h-screen w-[240px] flex-col border-r border-[#E2DDD8] bg-white">
      <div className="flex h-[72px] items-center px-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-[#E8660A] rounded-lg flex items-center justify-center text-white font-black text-xl">S</div>
          <span className="text-[#1A1714] font-bold text-xl tracking-tight">SupplyLink</span>
        </div>
      </div>

      <div className="flex-1 px-4 py-6 space-y-8 overflow-y-auto">
        <div>
          <p className="px-2 text-[10px] font-bold text-[#9B9590] uppercase tracking-[0.15em] mb-4">
            Menu
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-all group",
                    isActive 
                      ? "bg-[#FDF0E8] text-[#E8660A]" 
                      : "text-[#6B6560] hover:bg-[#F7F5F2] hover:text-[#1A1714]"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={cn("h-4 w-4", isActive ? "text-[#E8660A]" : "text-[#9B9590] group-hover:text-[#6B6560]")} />
                    {item.name}
                  </div>
                   {item.badge && (
                    <span className={cn(
                      "flex h-5 items-center justify-center rounded-full bg-[#C0392B] text-[10px] font-bold text-white px-1",
                      item.badge > 9 ? "min-w-[20px]" : "w-5"
                    )}>
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div>
          <p className="px-2 text-[10px] font-bold text-[#9B9590] uppercase tracking-[0.15em] mb-4">
            Actions
          </p>
          <div className="space-y-1">
            <button
              onClick={() => openAddDeliveryModal()}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#6B6560] hover:bg-[#F7F5F2] hover:text-[#1A1714] transition-all group"
            >
              <Plus className="h-4 w-4 text-[#9B9590] group-hover:text-[#6B6560]" />
              Add Delivery
            </button>
            <button
              onClick={() => openRecordSaleModal()}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#6B6560] hover:bg-[#F7F5F2] hover:text-[#1A1714] transition-all group"
            >
              <CircleDollarSign className="h-4 w-4 text-[#9B9590] group-hover:text-[#6B6560]" />
              Record Sale
            </button>
          </div>
        </div>

        {role === 'SUPER_ADMIN' && (
          <div>
            <p className="px-2 text-[10px] font-bold text-[#9B9590] uppercase tracking-[0.15em] mb-4">
              Admin
            </p>
            <nav className="space-y-1">
              {adminItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all group",
                      isActive 
                        ? "bg-[#FDF0E8] text-[#E8660A]" 
                        : "text-[#6B6560] hover:bg-[#F7F5F2] hover:text-[#1A1714]"
                    )}
                  >
                    <Icon className={cn("h-4 w-4", isActive ? "text-[#E8660A]" : "text-[#9B9590] group-hover:text-[#6B6560]")} />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </div>
        )}
      </div>

      <div className="p-4 mt-auto">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-all group"
        >
          <LogOut className="h-4 w-4 text-red-400 group-hover:text-red-600" />
          Logout
        </button>
      </div>
    </aside>
  )
}
