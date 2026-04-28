// src/app/(app)/bills/page.tsx
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BillsTable from '@/components/bills/BillsTable'
import { ReceiptText } from 'lucide-react'

export default async function BillsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) redirect('/onboarding')

  const limit = 10
  const deliveries = await prisma.delivery.findMany({
    where: { shopId: shop.id },
    include: {
      items: {
        include: { product: true }
      }
    },
    take: limit + 1,
    orderBy: { deliveryDate: 'desc' }
  })

  const hasMore = deliveries.length > limit
  const items = hasMore ? deliveries.slice(0, limit) : deliveries
  const nextCursor = hasMore ? items[items.length - 1].id : null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1714]">Delivery Bills</h1>
          <p className="text-[#6B6560]">History of stock received from suppliers</p>
        </div>
        <div className="p-3 bg-white rounded-2xl border border-[#E2DDD8] shadow-sm hidden md:block">
          <ReceiptText className="h-6 w-6 text-[#E8660A]" />
        </div>
      </div>

      <BillsTable initialDeliveries={items} initialNextCursor={nextCursor} />
    </div>
  )
}
