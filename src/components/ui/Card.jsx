import { motion } from 'framer-motion'
import { cn } from '../../utils/cn'

export default function Card({ children, className, hover = true, glow = false, ...props }) {
  return (
    <motion.div
      initial="rest"
      whileHover={hover ? 'hover' : undefined}
      variants={hover ? {
        rest: { scale: 1, boxShadow: '0 0 0px rgba(0,200,83,0)' },
        hover: { scale: 1.02, boxShadow: glow ? '0 0 20px rgba(0,200,83,0.2)' : '0 4px 20px rgba(0,0,0,0.3)' },
      } : undefined}
      transition={{ duration: 0.2 }}
      className={cn(
        'bg-bg-surface border border-border rounded-2xl p-6',
        'transition-colors duration-200',
        hover && 'hover:border-border-active cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}
