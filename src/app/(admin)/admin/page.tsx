// src/app/(admin)/admin/page.tsx
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import CreateShopForm from '@/components/admin/CreateShopForm'
import { redirect } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import ShopsTable from '@/components/admin/ShopsTable'
import { getShops, getPlatformStats } from '@/app/actions/admin'

import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Super Admin | SupplyLink',
  description: 'Management dashboard for SupplyLink platform administrators.',
}

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const profile = await prisma.profile.findUnique({
    where: { id: user.id }
  })

  if (profile?.role !== 'SUPER_ADMIN') {
    redirect('/')
  }

  // Fetch true platform-wide stats (BUG #14)
  const [shopsData, stats] = await Promise.all([
    getShops(),
    getPlatformStats()
  ])

  const { items, nextCursor } = shopsData

  return (
    <div className="min-h-screen bg-[#F7F5F2] p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-[#1A1714]">Super Admin Dashboard</h1>
            <p className="text-[#6B6560]">Manage shops and platform users</p>
          </div>
          <Badge className="bg-[#E8660A] hover:bg-[#E8660A] px-4 py-1 text-sm">
            Admin Mode
          </Badge>
        </div>

        {/* Platform Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white border-[#E2DDD8]">
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-[#6B6560]">Total Shops</div>
              <div className="text-2xl font-bold text-[#1A1714]">{stats.totalShops}</div>
            </CardContent>
          </Card>
          <Card className="bg-white border-[#E2DDD8]">
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-[#6B6560]">Active Shops</div>
              <div className="text-2xl font-bold text-green-600">
                {stats.activeShops}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-[#E2DDD8]">
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-[#6B6560]">Suspended</div>
              <div className="text-2xl font-bold text-red-600">
                {stats.suspendedShops}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Form */}
          <div className="lg:col-span-1">
            <CreateShopForm />
          </div>

          {/* Shop List */}
          <div className="lg:col-span-2">
            <Card className="shadow-sm border-[#E2DDD8]">
              <CardHeader>
                <CardTitle>Registered Shops</CardTitle>
              </CardHeader>
              <CardContent>
                <ShopsTable initialShops={items} initialNextCursor={nextCursor} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
