// src/app/actions/sales.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { handleActionError } from '@/lib/error-handler'

const recordSaleSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().positive(),
    sellingPrice: z.number().nonnegative(),
  })).min(1, 'At least one item is required'),
  notes: z.string().optional(),
  billImageUrl: z.string().optional(),
})

export async function recordSale(data: z.infer<typeof recordSaleSchema>) {
  try {
    const validated = recordSaleSchema.parse(data)
    
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const shop = await prisma.shop.findUnique({
      where: { profileId: user.id }
    })
    if (!shop) throw new Error('Shop not found')

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create one Sale record
      const sale = await tx.sale.create({
        data: {
          shopId: shop.id,
          notes: validated.notes,
          billImageUrl: validated.billImageUrl,
        }
      })

      // Create Sale Recorded Alert
      await tx.alert.create({
        data: {
          shopId: shop.id,
          type: 'SALE_RECORDED',
          message: `New sale recorded with ${validated.items.length} items.`,
        }
      })

      const updatedProducts = []

      // 2. Process each item
      for (const item of validated.items) {
        // Concurrency: Use SELECT FOR UPDATE to lock the product row
        const [product]: any[] = await tx.$queryRaw`
          SELECT * FROM "Product" 
          WHERE id = ${item.productId} 
          FOR UPDATE
        `

        if (!product || product.shopId !== shop.id) {
          throw new Error(`Product not found: ${item.productId}`)
        }

        if (product.currentStock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Available: ${product.currentStock}`)
        }

        // Save snapshot of current price
        await tx.saleItem.create({
          data: {
            saleId: sale.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: product.lastPricePaid || 0,
            sellingPrice: item.sellingPrice,
          }
        })

        // Update Product stock
        const updatedProduct = await tx.product.update({
          where: { id: item.productId },
          data: {
            currentStock: { decrement: item.quantity }
          }
        })

        updatedProducts.push(updatedProduct)

        // Create Alert if low or out
        if (updatedProduct.currentStock <= updatedProduct.lowStockAt) {
          await tx.alert.create({
            data: {
              shopId: shop.id,
              productId: item.productId,
              type: updatedProduct.currentStock <= 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK',
              message: `${updatedProduct.name} is ${updatedProduct.currentStock <= 0 ? 'out of stock' : 'running low'} (${updatedProduct.currentStock} remaining)`,
            }
          })
        }
      }

      return { sale, products: updatedProducts }
    }, {
      timeout: 10000 
    })

    revalidatePath('/inventory')
    revalidatePath('/alerts')
    revalidatePath('/sales')
    return { success: true, ...result }
  } catch (err: unknown) {
    return { success: false, error: handleActionError(err) }
  }
}

export async function getPaginatedSales(cursor?: string, limit = 10) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const shop = await prisma.shop.findUnique({
      where: { profileId: user.id }
    })
    if (!shop) throw new Error('Shop not found')

    const sales = await prisma.sale.findMany({
      where: { shopId: shop.id },
      include: {
        items: {
          include: { product: true }
        }
      },
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      orderBy: { saleDate: 'desc' }
    })

    const hasMore = sales.length > limit
    const items = hasMore ? sales.slice(0, limit) : sales
    const nextCursor = hasMore ? items[items.length - 1].id : null

    return { items, nextCursor, hasMore }
  } catch (err: unknown) {
    console.error('Error fetching sales:', err)
    return { items: [], nextCursor: null, hasMore: false }
  }
}
