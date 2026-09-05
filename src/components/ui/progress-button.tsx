'use client'
import { Loader2 } from 'lucide-react'
import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'

type Props = React.ComponentProps<typeof Button> & { pending?: boolean; duration?: number }

/**
 * Primary button that, while pending, starts dimmed and fills back to its full colour from left
 * to right over `duration` ms (then stays full), with a spinner before its label.
 */
export function ProgressButton({
  pending,
  duration = 3000,
  children,
  className = '',
  disabled,
  ...props
}: Props) {
  return (
    <Button
      className={`relative overflow-hidden ${pending ? 'bg-primary/40 disabled:opacity-100' : ''} ${className}`}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      {...props}
    >
      {pending && (
        <motion.span
          aria-hidden
          className="absolute inset-0 origin-left bg-primary"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: duration / 1000, ease: 'linear' }}
        />
      )}
      <span className="relative flex items-center gap-2">
        {pending && (
          <motion.span
            aria-hidden
            className="flex"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, ease: 'linear', duration: 1 }}
          >
            <Loader2 className="size-4" />
          </motion.span>
        )}
        {children}
      </span>
    </Button>
  )
}
