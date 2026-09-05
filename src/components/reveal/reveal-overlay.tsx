'use client'
import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { SheetHandle } from '@/components/ui/sheet-handle'
import { useFinishReveal } from '@/hooks/reveal/use-finish-reveal'
import { useDragToDismiss } from '@/hooks/use-drag-to-dismiss'
import { useIsPhone } from '@/hooks/use-is-phone'
import { slideUp, spring } from '@/lib/motion'
import { useClawStore } from '@/lib/store'
import { RevealMulti } from './reveal-multi'
import { RevealSingle } from './reveal-single'

export function RevealOverlay() {
  const pull = useClawStore((state) => (state.flow === 'reveal' ? state.pull : null))
  const { finish, isBusy } = useFinishReveal()
  const drag = useDragToDismiss(() => void finish())
  const isPhone = useIsPhone()

  if (!pull) return null

  const items = pull.items

  return (
    <Dialog.Root
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) void finish()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/90 backdrop-blur-lg" />
        <Dialog.Content asChild>
          <motion.div
            {...(isPhone
              ? slideUp
              : {
                  initial: { opacity: 0, scale: 0.6 },
                  animate: { opacity: 1, scale: 1 },
                  transition: { ...spring.bouncy, damping: 18 },
                })}
            {...drag.sheet}
            // Mobile: a bottom sheet. Single sizes to its content and scrolls if the screen is short; multi
            // keeps the full height because its grid divides a definite height between rows instead of scrolling.
            className={`fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-hidden rounded-t-2xl border border-border bg-card outline-none md:inset-4 md:rounded-2xl ${items.length === 1 ? 'max-h-[calc(100dvh-5rem)]' : 'top-20'}`}
          >
            <SheetHandle {...drag.handle} />
            <Dialog.Title className="sr-only">Your pull</Dialog.Title>
            <Dialog.Description className="sr-only">
              {items.length === 1 ? 'You pulled one item.' : `You pulled ${items.length} items.`}
            </Dialog.Description>
            <Dialog.Close
              aria-label="Close"
              className="absolute top-4 right-4 z-10 rounded-md text-foreground/70 hover:text-foreground md:top-6 md:right-6"
            >
              <X className="size-6" />
            </Dialog.Close>
            <div
              className={`flex min-h-0 flex-1 flex-col ${items.length === 1 ? 'overflow-y-auto' : ''}`}
            >
              {items.length === 1 ? (
                <RevealSingle item={items[0]} isBusy={isBusy} onFinish={finish} />
              ) : (
                <RevealMulti
                  items={items}
                  expiresAt={pull.expiresAt}
                  isBusy={isBusy}
                  onFinish={finish}
                />
              )}
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
