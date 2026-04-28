import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'
import * as dotenv from 'dotenv'
import path from 'path'

// Load env from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

const prisma = new PrismaClient()

async function seed() {
  const users = [
    {
      email: 'admin@supplylink.com',
      password: 'SupplyLink123',
      role: 'SUPER_ADMIN',
      shopName: 'SupplyLink HQ'
    },
    {
      email: 'shop@supplylink.com',
      password: 'SupplyLink123',
      role: 'OWNER',
      shopName: 'Vivek General Store'
    }
  ]

  console.log('🚀 Starting seed...')

  for (const u of users) {
    console.log(`\nProcessing ${u.email}...`)
    
    // 1. Create Supabase User
    const { data: { user }, error: authError } = await supabase.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true
    })

    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log(`⚠️ User ${u.email} already exists in Auth.`)
        // Try to fetch existing user
        const { data: { users: existingUsers } } = await supabase.auth.admin.listUsers()
        const existingUser = existingUsers.find(eu => eu.email === u.email)
        if (existingUser) {
          await syncPrisma(existingUser.id, u)
        }
      } else {
        console.error(`❌ Error creating ${u.email}:`, authError.message)
      }
      continue
    }

    if (user) {
      console.log(`✅ Auth user created: ${user.id}`)
      await syncPrisma(user.id, u)
    }
  }

  console.log('\n✨ Seed complete!')
}

async function syncPrisma(userId: string, u: any) {
  try {
    const profile = await prisma.profile.upsert({
      where: { id: userId },
      update: { role: u.role as any },
      create: {
        id: userId,
        email: u.email,
        role: u.role as any
      }
    })
    console.log(`✅ Profile synced: ${profile.role}`)

    if (u.role === 'OWNER') {
      const shop = await prisma.shop.upsert({
        where: { profileId: userId },
        update: { name: u.shopName },
        create: {
          profileId: userId,
          name: u.shopName,
          ownerName: 'Vivek Singh'
        }
      })
      console.log(`✅ Shop created: ${shop.name}`)
    }
  } catch (err: any) {
    console.error(`❌ Prisma error for ${u.email}:`, err.message)
  }
}

seed()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect()
  })
