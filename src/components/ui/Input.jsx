import { forwardRef } from 'react'
import { cn } from '../../utils/cn'

const Input = forwardRef(({ label, error, icon: Icon, className, ...props }, ref) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-text-secondary">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        )}
        <input
          ref={ref}
          className={cn(
            'w-full bg-bg-elevated border border-border rounded-xl px-4 py-3 text-sm text-text-primary',
            'placeholder:text-text-muted',
            'focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-border-active',
            'transition-all duration-200',
            Icon && 'pl-10',
            error && 'border-red-500/50 focus:ring-red-500/40',
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-red-400 mt-1">{error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
export default Input
