// src/app/(app)/sales/page.tsx
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SalesTable from '@/components/sales/SalesTable'
import { ArrowUpRight } from 'lucide-react'

export default async function SalesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) redirect('/onboarding')

  const limit = 10
  const salesRaw = await prisma.sale.findMany({
    where: { shopId: shop.id },
    include: {
      items: {
        include: { product: true }
      }
    },
    take: limit + 1,
    orderBy: { createdAt: 'desc' }
  })

  const hasMore = salesRaw.length > limit
  const items = hasMore ? salesRaw.slice(0, limit) : salesRaw
  const nextCursor = hasMore ? items[items.length - 1].id : null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1714]">Sales History</h1>
          <p className="text-[#6B6560]">Track all sales processed in your shop</p>
        </div>
        <div className="p-3 bg-white rounded-2xl border border-[#E2DDD8] shadow-sm hidden md:block">
          <ArrowUpRight className="h-6 w-6 text-[#E8660A]" />
        </div>
      </div>

      <SalesTable initialSales={items as any} initialNextCursor={nextCursor} />
    </div>
  )
}
