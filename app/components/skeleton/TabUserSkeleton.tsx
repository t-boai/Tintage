import { Skeleton } from "@/components/ui/skeleton";

export const TabUserSkeleton = () => (
  <div className="space-y-6">
    <div className="space-y-2">
      <Skeleton className="h-8 w-48 rounded-lg" />
      <Skeleton className="h-4 w-72 rounded-md" />
    </div>
    <div className="space-y-4 rounded-3xl border border-neutral-100 bg-white p-6 shadow-sm">
      <Skeleton className="h-10 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-2xl" />
      <Skeleton className="h-32 w-full rounded-2xl" />
    </div>
  </div>
);
