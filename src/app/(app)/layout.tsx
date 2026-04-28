import AppShell from '@/components/layout/AppShell'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import ModalProvider from '@/components/providers/ModalProvider'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Parallel fetching of profile/shop and alert count for better performance (M4)
  const [profile, unreadAlertsCount] = await Promise.all([
    prisma.profile.findUnique({
      where: { id: user.id },
      include: { 
        shop: {
          include: {
            products: {
              where: { isActive: true },
              select: { id: true, name: true, currentStock: true, unit: true }
            }
          }
        } 
      }
    }),
    prisma.alert.count({
      where: { 
        shop: { profileId: user.id },
        isRead: false 
      }
    })
  ])

  const productsData = profile?.shop?.products.map(p => ({
    id: p.id,
    name: p.name,
    currentStock: p.currentStock,
    unit: p.unit
  })) || []


  return (
    <AppShell role={profile?.role} unreadAlerts={unreadAlertsCount}>
      {children}
      <ModalProvider products={productsData} />
    </AppShell>
  )
}

