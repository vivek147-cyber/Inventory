// src/app/actions/products.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { handleActionError } from '@/lib/error-handler'

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  categoryId: z.string().optional(),
  emoji: z.string().min(1, 'Emoji is required'),
  unit: z.string().min(1, 'Unit is required'),
  initialStock: z.number().nonnegative().default(0),
  lowStockAt: z.number().nonnegative().default(10),
  defaultSupplier: z.string().optional(),
  notes: z.string().optional(),
})

const updateProductSchema = productSchema.partial()

const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  emoji: z.string().optional(),
  color: z.string().optional(),
})

export async function addProduct(data: z.infer<typeof productSchema>) {
  try {
    const validated = productSchema.parse(data)
    
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const shop = await prisma.shop.findUnique({
      where: { profileId: user.id }
    })
    if (!shop) throw new Error('Shop not found')

    const product = await prisma.$transaction(async (tx) => {
      const p = await tx.product.create({
        data: {
          shopId: shop.id,
          name: validated.name,
          categoryId: validated.categoryId,
          emoji: validated.emoji,
          unit: validated.unit,
          currentStock: validated.initialStock,
          lowStockAt: validated.lowStockAt,
          defaultSupplier: validated.defaultSupplier,
          notes: validated.notes,
        }
      })

      // If initial stock > 0, log an opening stock delivery
      if (validated.initialStock > 0) {
        const delivery = await tx.delivery.create({
          data: {
            shopId: shop.id,
            supplierName: validated.defaultSupplier || 'Opening Stock',
            totalAmount: 0,
            notes: 'Opening stock added during product creation',
          }
        })

        await tx.deliveryItem.create({
          data: {
            deliveryId: delivery.id,
            productId: p.id,
            quantity: validated.initialStock,
            unitPrice: 0,
            totalPrice: 0,
          }
        })
      }

      return p
    })

    revalidatePath('/inventory')
    return { success: true, product }
  } catch (err: unknown) {
    return { success: false, error: handleActionError(err) }
  }
}

export async function addCategory(data: z.infer<typeof categorySchema>) {
  try {
    const validated = categorySchema.parse(data)
    
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const shop = await prisma.shop.findUnique({
      where: { profileId: user.id }
    })
    if (!shop) throw new Error('Shop not found')

    const category = await prisma.category.create({
      data: {
        shopId: shop.id,
        name: validated.name,
        emoji: validated.emoji,
        color: validated.color,
      }
    })
    revalidatePath('/categories')
    revalidatePath('/inventory')
    return { success: true, category }
  } catch (err: unknown) {
    return { success: false, error: handleActionError(err) }
  }
}

export async function deleteCategory(id: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const shop = await prisma.shop.findUnique({
      where: { profileId: user.id }
    })
    if (!shop) throw new Error('Shop not found')

    await prisma.category.delete({
      where: { id, shopId: shop.id }
    })
    revalidatePath('/categories')
    revalidatePath('/inventory')
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: handleActionError(err) }
  }
}

export async function getCategories() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) return []

  return prisma.category.findMany({
    where: { shopId: shop.id },
    orderBy: { name: 'asc' }
  })
}

export async function getProductsShort() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id }
  })
  if (!shop) return []

  return prisma.product.findMany({
    where: { shopId: shop.id, isActive: true },
    select: {
      id: true,
      name: true,
      currentStock: true,
      unit: true
    },
    orderBy: { name: 'asc' }
  })
}

export async function updateProduct(id: string, data: z.infer<typeof updateProductSchema>) {
  try {
    const validated = updateProductSchema.parse(data)
    
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const shop = await prisma.shop.findUnique({
      where: { profileId: user.id }
    })
    if (!shop) throw new Error('Shop not found')

    const product = await prisma.product.update({
      where: { id, shopId: shop.id },
      data: {
        name: validated.name,
        categoryId: validated.categoryId,
        emoji: validated.emoji,
        unit: validated.unit,
        lowStockAt: validated.lowStockAt,
        defaultSupplier: validated.defaultSupplier,
        notes: validated.notes,
      }
    })
    revalidatePath('/inventory')
    revalidatePath(`/product/${id}`)
    return { success: true, product }
  } catch (err: unknown) {
    return { success: false, error: handleActionError(err) }
  }
}

export async function deleteProduct(id: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const shop = await prisma.shop.findUnique({
      where: { profileId: user.id }
    })
    if (!shop) throw new Error('Shop not found')

    // Soft delete by setting isActive to false
    await prisma.product.update({
      where: { id, shopId: shop.id },
      data: { isActive: false }
    })
    revalidatePath('/inventory')
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: handleActionError(err) }
  }
}

export async function getProductsPaginated({
  cursor,
  limit = 50,
  search,
  status,
  categoryId
}: {
  cursor?: string
  limit?: number
  search?: string
  status?: string
  categoryId?: string
}) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const shop = await prisma.shop.findUnique({
      where: { profileId: user.id }
    })
    if (!shop) throw new Error('Shop not found')

    // Build where clause
    const where: any = {
      shopId: shop.id,
      isActive: true,
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { defaultSupplier: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (categoryId) {
      where.categoryId = categoryId
    }

    // Status filter is complex (column comparisons) so we might need to handle it 
    // carefully or just fetch a bit more and filter in JS if the DB doesn't support 
    // calculated column comparisons easily in 'where'. 
    // Prisma can do it with 'gt' etc. but currentStock <= lowStockAt needs raw or special handling.
    
    // For now, let's fetch with search/category and then filter status in JS 
    // BUT to make pagination work with status filter, it's better to do it in DB.
    
    const products = await prisma.product.findMany({
      where,
      include: { category: true },
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      orderBy: { name: 'asc' }
    })

    let filtered = products.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category?.name || 'Uncategorized',
      categoryId: p.categoryId,
      emoji: p.emoji,
      currentStock: p.currentStock,
      unit: p.unit,
      lowStockAt: p.lowStockAt,
      lastPricePaid: p.lastPricePaid
    }))

    // Apply status filter in JS if DB filter is too complex for simple Prisma where
    if (status === 'low') {
      filtered = filtered.filter(p => p.currentStock <= p.lowStockAt && p.currentStock > 0)
    } else if (status === 'out') {
      filtered = filtered.filter(p => p.currentStock <= 0)
    }

    const hasMore = filtered.length > limit
    const items = hasMore ? filtered.slice(0, limit) : filtered
    const nextCursor = hasMore ? items[items.length - 1].id : null

    return { items, nextCursor, hasMore }
  } catch (err: unknown) {
    console.error('Pagination error:', err)
    return { items: [], nextCursor: null, hasMore: false }
  }
}
