// src/app/actions/stock.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const adjustStockSchema = z.object({
  productId: z.string().min(1),
  newStock: z.number().nonnegative(),
  reason: z.string().optional(),
})

export async function adjustStock(data: z.infer<typeof adjustStockSchema>) {
  const validated = adjustStockSchema.parse(data)
  
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) throw new Error('Shop not found')

  try {
    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: validated.productId }
      })

      if (!product || product.shopId !== shop.id) {
        throw new Error('Product not found')
      }

      // Create Adjustment record
      const adjustment = await tx.stockAdjustment.create({
        data: {
          shopId: shop.id,
          productId: validated.productId,
          oldStock: product.currentStock,
          newStock: validated.newStock,
          reason: validated.reason,
        }
      })

      // Update Product
      const updatedProduct = await tx.product.update({
        where: { id: validated.productId },
        data: { currentStock: validated.newStock }
      })

      // Create Alert if needed
      if (updatedProduct.currentStock <= updatedProduct.lowStockAt) {
        await tx.alert.create({
          data: {
            shopId: shop.id,
            productId: validated.productId,
            type: updatedProduct.currentStock <= 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK',
            message: `${updatedProduct.name} stock adjusted to ${updatedProduct.currentStock}`,
          }
        })
      }

      return { adjustment, product: updatedProduct }
    })

    revalidatePath('/inventory')
    revalidatePath('/alerts')
    revalidatePath(`/product/${validated.productId}`)
    return { success: true, ...result }
  } catch (err: any) {
    if (err instanceof z.ZodError) throw new Error(err.issues[0].message)
    throw new Error(err.message)
  }
}
