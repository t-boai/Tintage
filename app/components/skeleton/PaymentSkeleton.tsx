import { Skeleton } from "@/components/ui/skeleton";

export const PaymentSkeleton = () => (
  <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
    <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
      <div className="space-y-2">
        <Skeleton className="h-5 w-32 rounded-md" />
        <Skeleton className="h-3 w-48 rounded-md" />
      </div>
      <Skeleton className="h-5 w-24 rounded-md" />
    </div>
    <div className="flex flex-col divide-y divide-neutral-100">
      <div className="flex items-center gap-4 px-6 py-5">
        <Skeleton className="h-5 w-5 rounded-full" />
        <Skeleton className="h-5 w-32 rounded-md" />
      </div>
      <div className="flex items-center gap-4 px-6 py-5">
        <Skeleton className="h-5 w-5 rounded-full" />
        <Skeleton className="h-5 w-48 rounded-md" />
      </div>
    </div>
  </div>
);
