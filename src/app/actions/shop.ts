// src/app/actions/shop.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { handleActionError } from '@/lib/error-handler'

const updateShopSchema = z.object({
  ownerName: z.string().min(1, 'Owner name is required'),
  city: z.string().min(1, 'City is required'),
  categories: z.array(z.object({
    name: z.string().min(1),
    emoji: z.string().min(1),
  })).optional().default([]),
})

export async function updateShop(data: z.infer<typeof updateShopSchema>) {
  try {
    const validated = updateShopSchema.parse(data)
    
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const shop = await prisma.shop.findUnique({
      where: { profileId: user.id }
    })
    if (!shop) throw new Error('Shop not found')

    await prisma.$transaction(async (tx) => {
      // 1. Update Shop basic info
      await tx.shop.update({
        where: { id: shop.id },
        data: {
          ownerName: validated.ownerName,
          city: validated.city,
        }
      })

      // 2. Create Categories
      if (validated.categories.length > 0) {
        for (const cat of validated.categories) {
          await tx.category.upsert({
            where: {
              shopId_name: {
                shopId: shop.id,
                name: cat.name
              }
            },
            update: {
              emoji: cat.emoji
            },
            create: {
              shopId: shop.id,
              name: cat.name,
              emoji: cat.emoji,
            }
          })
        }
      }
    })

    revalidatePath('/')
    revalidatePath('/inventory')
    revalidatePath('/categories')
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: handleActionError(err) }
  }
}
