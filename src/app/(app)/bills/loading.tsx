// src/app/(app)/bills/loading.tsx
import { Skeleton } from "@/components/ui/skeleton"

export default function BillsLoading() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-12 w-12 rounded-2xl" />
      </div>

      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#E2DDD8] p-5 flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="flex-1 space-y-2 w-full">
              <div className="flex justify-between items-start">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-5 w-24" />
              </div>
              <Skeleton className="h-4 w-1/4" />
              <div className="pt-2 flex flex-wrap gap-2">
                <Skeleton className="h-6 w-20 rounded-md" />
                <Skeleton className="h-6 w-20 rounded-md" />
              </div>
            </div>
            <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-2 border-t md:border-t-0 md:border-l border-[#E2DDD8] pt-4 md:pt-0 md:pl-6">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-7 w-28" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
