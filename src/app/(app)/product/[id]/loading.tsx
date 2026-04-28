// src/app/(app)/product/[id]/loading.tsx
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="max-w-[1400px] mx-auto px-6 py-10 space-y-10 animate-in fade-in duration-500">
      {/* Hero Skeleton */}
      <div className="h-64 w-full bg-white rounded-[32px] border border-[#E2DDD8] p-8 flex flex-col justify-between">
        <div className="flex items-center gap-6">
          <Skeleton className="h-20 w-20 rounded-[24px]" />
          <div className="space-y-3">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-12 w-32 rounded-xl" />
          <Skeleton className="h-12 w-32 rounded-xl" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
          <div className="bg-white rounded-[32px] border border-[#E2DDD8] p-8 space-y-6">
            <Skeleton className="h-8 w-48" />
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-4 space-y-10">
          <div className="h-64 bg-white rounded-[32px] border border-[#E2DDD8] p-8">
            <Skeleton className="h-full w-full" />
          </div>
          <div className="h-48 bg-white rounded-[32px] border border-[#E2DDD8] p-8">
            <Skeleton className="h-full w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
