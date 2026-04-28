// src/app/actions/admin.ts
'use server'

import { createAdminClient, createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { handleActionError } from '@/lib/error-handler'

const createShopOwnerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  shopName: z.string().min(1, 'Shop name is required'),
})

export async function createShopOwner(data: z.infer<typeof createShopOwnerSchema>) {
  try {
    const validated = createShopOwnerSchema.parse(data)

    // 1. Check if caller is SUPER_ADMIN
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('Unauthorized')

    const adminProfile = await prisma.profile.findUnique({
      where: { id: user.id }
    })

    if (adminProfile?.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only Super Admins can create shops')
    }

    // 2. Create Auth User
    const adminClient = await createAdminClient()
    const { data: newUser, error: authError } = await adminClient.auth.admin.createUser({
      email: validated.email,
      password: validated.password,
      email_confirm: true,
    })

    if (authError) throw new Error(authError.message)

    // 3. Create Profile and Shop in Prisma
    try {
      await prisma.$transaction(async (tx) => {
        const profile = await tx.profile.create({
          data: {
            id: newUser.user.id,
            email: validated.email,
            role: 'OWNER',
          }
        })

        await tx.shop.create({
          data: {
            profileId: profile.id,
            name: validated.shopName,
          }
        })
      })
      
      revalidatePath('/admin')
      return { success: true }
    } catch (err: any) {
      // Rollback: Delete Supabase user if Prisma fails
      console.error('Prisma creation failed, rolling back Supabase user:', err)
      await adminClient.auth.admin.deleteUser(newUser.user.id)
      throw err
    }
  } catch (err: unknown) {
    return { success: false, error: handleActionError(err) }
  }
}

export async function getShops(cursor?: string, search?: string, limit = 10) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const adminProfile = await prisma.profile.findUnique({
      where: { id: user.id }
    })
    if (adminProfile?.role !== 'SUPER_ADMIN') throw new Error('Forbidden')

    const where: Prisma.ShopWhereInput = {}
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { profile: { email: { contains: search, mode: 'insensitive' } } }
      ]
    }

    const shops = await prisma.shop.findMany({
      where,
      include: {
        profile: true,
        _count: {
          select: { products: true }
        }
      },
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      orderBy: { createdAt: 'desc' }
    })

    const hasMore = shops.length > limit
    const items = hasMore ? shops.slice(0, limit) : shops
    const nextCursor = hasMore ? items[items.length - 1].id : null

    return { items, nextCursor, hasMore }
  } catch (err: unknown) {
    console.error('Error fetching shops:', err)
    return { items: [], nextCursor: null, hasMore: false }
  }
}

export async function toggleShopActive(shopId: string, isActive: boolean, reason?: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const adminProfile = await prisma.profile.findUnique({
      where: { id: user.id }
    })
    if (adminProfile?.role !== 'SUPER_ADMIN') throw new Error('Forbidden')

    await prisma.shop.update({
      where: { id: shopId },
      data: { 
        isActive,
        suspendedAt: isActive ? null : new Date(),
        suspendedReason: isActive ? null : reason
      }
    })

    revalidatePath('/admin')
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: handleActionError(err) }
  }
}

export async function getPlatformStats() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const adminProfile = await prisma.profile.findUnique({
      where: { id: user.id }
    })
    if (adminProfile?.role !== 'SUPER_ADMIN') throw new Error('Forbidden')

    const [totalShops, activeShops, suspendedShops] = await Promise.all([
      prisma.shop.count(),
      prisma.shop.count({ where: { isActive: true } }),
      prisma.shop.count({ where: { isActive: false } })
    ])

    return { totalShops, activeShops, suspendedShops }
  } catch (err: unknown) {
    console.error('Error fetching platform stats:', err)
    return { totalShops: 0, activeShops: 0, suspendedShops: 0 }
  }
}
