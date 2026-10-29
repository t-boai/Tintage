import { Skeleton } from "@/components/ui/skeleton";

export const OrderShippingSkeleton = () => (
  <div className="overflow-hidden rounded-3xl border border-neutral-200/60 bg-white shadow-sm">
    <div className="flex items-center gap-3 border-b border-neutral-100 bg-neutral-50/50 p-6">
      <Skeleton className="h-8 w-8 rounded-full" />
      <Skeleton className="h-5 w-64 rounded-md" />
    </div>
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-5 rounded-full" />
        <Skeleton className="h-5 w-32 rounded-md" />
      </div>
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2 py-1">
              <Skeleton className="h-4 w-3/4 rounded-md" />
              <Skeleton className="h-3 w-1/4 rounded-md" />
              <Skeleton className="h-4 w-24 rounded-md" />
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-4 rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
        <Skeleton className="h-4 w-48 rounded-md" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      </div>
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  </div>
);
