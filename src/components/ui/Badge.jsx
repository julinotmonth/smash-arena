import { cn } from '../../utils/cn'
import { statusConfig } from '../../constants/statusConfig'

export default function Badge({ status, className }) {
  const config = statusConfig[status]
  if (!config) return null

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
      config.color,
      className
    )}>
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      {config.label}
    </span>
  )
}
