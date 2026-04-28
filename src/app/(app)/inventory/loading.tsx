// src/app/(app)/inventory/loading.tsx
import { Skeleton } from "@/components/ui/skeleton"

export default function InventoryLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl border border-[#E2DDD8]" />
        ))}
      </div>

      <div className="bg-white rounded-[32px] border border-[#E2DDD8] overflow-hidden">
        <div className="p-6 border-b border-[#E2DDD8] flex items-center justify-between">
          <Skeleton className="h-10 w-96 rounded-xl" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
        <div className="p-0">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-b border-gray-50">
              <Skeleton className="h-10 w-10 rounded-lg ml-2" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-8 w-24 rounded-full mr-4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
