// src/app/(app)/product/[id]/page.tsx
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import ProductDetailHero from '@/components/product/ProductDetailHero'
import PriceTrendChart from '@/components/product/PriceTrendChart'
import ProductHistory from '@/components/product/ProductHistory'
import ProductInsights from '@/components/product/ProductInsights'

interface ProductPageProps {
  params: Promise<{ id: string }>
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params
  
  // Parallel Fetching
  const supabase = await createClient()
  const [userResult, product] = await Promise.all([
    supabase.auth.getUser(),
    prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        shop: true,
        deliveryItems: {
          include: { delivery: true },
          orderBy: { delivery: { deliveryDate: 'desc' } }
        },
        saleItems: {
          include: { sale: true },
          orderBy: { sale: { createdAt: 'desc' } }
        },
        stockAdjustments: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })
  ])

  const user = userResult.data.user
  if (!user) redirect('/login')
  if (!product) notFound()

  // Prepare chart data (Price History)
  const chartData = product.deliveryItems
    .map(di => ({
      date: di.delivery.deliveryDate,
      price: di.unitPrice,
      supplier: di.delivery.supplierName
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  // Consolidate movement history with enriched data for the UI
  const history = [
    ...product.deliveryItems.map(di => ({
      type: 'DELIVERY' as const,
      date: di.delivery.deliveryDate,
      quantity: di.quantity,
      label: di.delivery.supplierName,
      subLabel: `#${di.delivery.billRef || 'INV-' + di.id.slice(-4).toUpperCase()}`,
      amount: `₹${(di.quantity * di.unitPrice).toLocaleString('en-IN')}`,
      id: di.id
    })),
    ...product.saleItems.map(si => ({
      type: 'SALE' as const,
      date: si.sale.createdAt,
      quantity: -si.quantity,
      label: 'Standard Sale',
      subLabel: si.notes || 'Counter sale',
      amount: `-${si.quantity}`,
      id: si.id
    })),
    ...((product as any).stockAdjustments || []).map((sa: any) => ({
      type: 'ADJUSTMENT' as const,
      date: sa.createdAt,
      quantity: sa.newStock - sa.oldStock,
      label: 'Manual Adjustment',
      subLabel: sa.reason || 'Inventory correction',
      id: sa.id
    }))
  ].sort((a, b) => b.date.getTime() - a.date.getTime())

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-10 space-y-10">
      <ProductDetailHero product={product} />
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
          <ProductHistory history={history} unit={product.unit} />
        </div>
        
        <div className="lg:col-span-4 space-y-10">
          <PriceTrendChart data={chartData} />
          <ProductInsights product={product} />
        </div>
      </div>
    </div>
  )
}
