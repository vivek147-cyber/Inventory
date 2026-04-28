'use server'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const logDeliverySchema = z.object({
  supplierName: z.string().min(1, 'Supplier name is required'),
  deliveryDate: z.date().or(z.string().transform(val => new Date(val))),
  billRef: z.string().optional(),
  billImageUrl: z.string().optional(),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().positive(),
    unitPrice: z.number().nonnegative(),
  })).min(1, 'At least one item is required'),
})

export async function logDelivery(data: z.infer<typeof logDeliverySchema>) {
  const validated = logDeliverySchema.parse(data)
  
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) throw new Error('Shop not found')

  try {
    const delivery = await prisma.$transaction(async (tx) => {
      // 1. Create Delivery
      const d = await tx.delivery.create({
        data: {
          shopId: shop.id,
          supplierName: validated.supplierName,
          deliveryDate: validated.deliveryDate,
          billRef: validated.billRef,
          billImageUrl: validated.billImageUrl,
          totalAmount: validated.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0),
        }
      })

      // 2. Create DeliveryItems and update Product stock
      for (const item of validated.items) {
        // BUG #13: Verify product ownership to prevent IDOR
        const product = await tx.product.findUnique({
          where: { id: item.productId }
        })

        if (!product || product.shopId !== shop.id) {
          throw new Error(`Product not found or access denied: ${item.productId}`)
        }

        await tx.deliveryItem.create({
          data: {
            deliveryId: d.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.quantity * item.unitPrice
          }
        })

        await tx.product.update({
          where: { id: item.productId },
          data: {
            currentStock: { increment: item.quantity },
            lastPricePaid: item.unitPrice
          }
        })

        // 3. Create Alert for restock
        await tx.alert.create({
          data: {
            shopId: shop.id,
            productId: item.productId,
            type: 'DELIVERY_LOGGED',
            message: `Received ${item.quantity} units from ${validated.supplierName}`,
          }
        })
      }

      return d
    })

    revalidatePath('/inventory')
    revalidatePath('/bills')
    return { success: true, delivery }
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      throw new Error(err.issues[0].message)
    }
    throw new Error(err.message)
  }
}

export async function getPaginatedDeliveries(cursor?: string, limit = 10) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) throw new Error('Shop not found')

  const deliveries = await prisma.delivery.findMany({
    where: { shopId: shop.id },
    include: {
      items: {
        include: { product: true }
      }
    },
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : 0,
    orderBy: { deliveryDate: 'desc' }
  })

  const hasMore = deliveries.length > limit
  const items = hasMore ? deliveries.slice(0, limit) : deliveries
  const nextCursor = hasMore ? items[items.length - 1].id : null

  return { items, nextCursor, hasMore }
}
