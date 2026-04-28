// src/components/product/PriceTrendChart.tsx
'use client'

import { format } from 'date-fns'
import { 
  Area, 
  AreaChart, 
  CartesianGrid, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis 
} from 'recharts'

interface PricePoint {
  date: Date
  price: number
  supplier: string
}

export default function PriceTrendChart({ data }: { data: PricePoint[] }) {
  if (data.length === 0) {
    return (
      <div className="h-48 flex flex-col items-center justify-center bg-white rounded-[32px] border border-[#E2DDD8] text-[#9B9590]">
        <p className="font-medium">No price history available</p>
      </div>
    )
  }

  const chartData = data.map(d => ({
    name: format(new Date(d.date), 'MMM d'),
    price: d.price,
    supplier: d.supplier,
  }))

  return (
    <div className="p-8 bg-white rounded-[32px] border border-[#E2DDD8] shadow-sm space-y-6">
      <h3 className="text-xl font-bold text-[#1A1714]">Cost per unit trend</h3>
      
      <div className="h-[200px] w-full min-w-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E8660A" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#E8660A" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EDEA" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 10, fill: '#9B9590', fontWeight: 600 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 10, fill: '#9B9590', fontWeight: 600 }}
            />
            <Tooltip 
              contentStyle={{ 
                borderRadius: '16px', 
                border: '1px solid #E2DDD8',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                padding: '12px',
                backgroundColor: 'white'
              }}
              labelStyle={{ fontWeight: 'bold', color: '#1A1714', marginBottom: '4px' }}
              itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#E8660A' }}
              formatter={(value: any) => [`₹${value}`, 'Price']}
            />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#E8660A" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              dot={{ r: 4, fill: '#E8660A', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6, fill: '#E8660A', strokeWidth: 2, stroke: '#fff shadow-sm' }}
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
