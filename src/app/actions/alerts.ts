// src/app/actions/alerts.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getPaginatedAlerts(cursor?: string, limit = 10) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) throw new Error('Shop not found')

  const alerts = await prisma.alert.findMany({
    where: { shopId: shop.id },
    include: { product: true },
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : 0,
    orderBy: { createdAt: 'desc' }
  })

  const hasMore = alerts.length > limit
  const items = hasMore ? alerts.slice(0, limit) : alerts
  const nextCursor = hasMore ? items[items.length - 1].id : null

  return { items, nextCursor, hasMore }
}

export async function markAllAsRead() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) throw new Error('Shop not found')

  await prisma.alert.updateMany({
    where: { 
      shopId: shop.id,
      isRead: false 
    },
    data: { isRead: true }
  })

  revalidatePath('/alerts')
  revalidatePath('/')
  return { success: true }
}
