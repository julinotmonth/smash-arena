import { cn } from '../../utils/cn'

export function Skeleton({ className, ...props }) {
  return <div className={cn('skeleton', className)} {...props} />
}

export default function LoadingSpinner({ size = 'md', className }) {
  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div className={cn(
        'border-2 border-bg-overlay border-t-primary rounded-full animate-spin',
        sizes[size]
      )} />
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-bg-base p-8 space-y-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-48 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
