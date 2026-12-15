import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-xl bg-muted', className)}
    />
  );
}

export function CareerCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="size-10 rounded-xl" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="mt-5 h-5 w-3/4" />
        <Skeleton className="mt-2 h-4 w-full" />
        <Skeleton className="mt-1.5 h-4 w-2/3" />
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="size-4 rounded-full" />
      </div>
    </div>
  );
}

export function SubjectCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div>
        <div className="p-2.5 pb-0">
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
        <div className="p-5 pt-4">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="mt-2.5 h-5 w-3/4" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-1.5 h-4 w-5/6" />
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-border px-5 py-3.5">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-3.5 w-20" />
      </div>
    </div>
  );
}

export function SubjectDetailSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Skeleton className="mb-6 h-4 w-32" />
      <div className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-8 w-2/3" />
        <Skeleton className="mt-3 h-4 w-full" />
        <Skeleton className="mt-1.5 h-4 w-4/5" />
      </div>
      <div className="mt-6 flex gap-2">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-10 w-32 rounded-xl" />
        ))}
      </div>
      <div className="mt-4 rounded-2xl border border-border bg-surface p-5 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 py-2">
            <Skeleton className="size-9 rounded-xl" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-3.5 w-14" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResourceListSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-3 py-1">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 py-2">
          <Skeleton className="size-9 rounded-xl" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-3.5 w-14" />
        </div>
      ))}
    </div>
  );
}

export function AdminListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="mt-4 space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-3 py-2">
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <div className="flex gap-1.5">
            <Skeleton className="size-8 rounded-lg" />
            <Skeleton className="size-8 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
