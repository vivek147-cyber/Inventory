// src/app/(app)/alerts/page.tsx
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Bell } from 'lucide-react'
import AlertsList from '@/components/alerts/AlertsList'

export default async function AlertsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) redirect('/onboarding')

  const limit = 15
  const alerts = await prisma.alert.findMany({
    where: { shopId: shop.id },
    include: { product: true },
    orderBy: { createdAt: 'desc' },
    take: limit + 1
  })

  const hasMore = alerts.length > limit
  const items = hasMore ? alerts.slice(0, limit) : alerts
  const nextCursor = hasMore ? items[items.length - 1].id : null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1714]">Notification Center</h1>
          <p className="text-[#6B6560]">Stay updated on stock levels and movements</p>
        </div>
        <div className="p-3 bg-white rounded-2xl border border-[#E2DDD8] shadow-sm hidden md:block">
          <Bell className="h-6 w-6 text-[#E8660A]" />
        </div>
      </div>

      <AlertsList initialAlerts={items} initialNextCursor={nextCursor} />
    </div>
  )
}
