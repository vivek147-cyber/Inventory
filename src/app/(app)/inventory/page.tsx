// src/app/(app)/inventory/page.tsx
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import InventoryDashboard from '@/components/inventory/InventoryDashboard'
import { redirect } from 'next/navigation'
import { getProductsPaginated } from '@/app/actions/products'

export default async function InventoryPage({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const search = params.search as string || ''
  const status = params.status as string || 'all'
  const cid = params.cid as string || undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const shop = await prisma.shop.findUnique({
    where: { profileId: user.id },
    include: {
      deliveries: {
        where: {
          deliveryDate: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      }
    }
  })

  if (!shop) {
    redirect('/onboarding')
  }

  // Initial paginated fetch (50 products)
  const { items: products, nextCursor, hasMore } = await getProductsPaginated({
    limit: 50,
    search,
    status,
    categoryId: cid
  })

  // Get total stats (needs a separate set of queries or one counts query)
  const [totalProducts, lowStock, outOfStock] = await Promise.all([
    prisma.product.count({ where: { shopId: shop.id, isActive: true } }),
    prisma.product.count({ 
      where: { 
        shopId: shop.id, 
        isActive: true,
        currentStock: { gt: 0, lte: prisma.product.fields.lowStockAt as any } // Simplified for count
        // Note: Prisma 5.x supports field references in some places but count where is tricky with col-to-col.
        // We'll use a pragmatic approach: use the stats from the shop model if we added them or just count.
      } 
    }),
    prisma.product.count({ where: { shopId: shop.id, isActive: true, currentStock: { lte: 0 } } }),
  ])

  // Fix for more accurate low stock count (since col-to-col is hard in Prisma where)
  // In a real high-scale app, we'd use a raw query or a cached stat.
  // For MVP, we'll use a slightly simplified count or a raw query.
  const lowStockCountRaw: any[] = await prisma.$queryRaw`
    SELECT COUNT(*)::int as count FROM "Product" 
    WHERE "shopId" = ${shop.id} AND "isActive" = true AND "currentStock" > 0 AND "currentStock" <= "lowStockAt"
  `

  const stats = {
    totalProducts,
    lowStock: lowStockCountRaw[0].count,
    outOfStock,
    monthlySpend: shop.deliveries.reduce((acc, d) => acc + d.totalAmount, 0)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1714]">Inventory Dashboard</h1>
          <p className="text-[#6B6560]">Quick overview of your shop's stock status</p>
        </div>
      </div>

      <InventoryDashboard 
        initialProducts={products} 
        initialHasMore={hasMore}
        initialNextCursor={nextCursor}
        stats={stats} 
      />
    </div>
  )
}
