'use client'
import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { useFinishReveal } from '@/hooks/reveal/use-finish-reveal'
import { spring } from '@/lib/motion'
import { useClawStore } from '@/lib/store'
import { RevealMulti } from './reveal-multi'
import { RevealSingle } from './reveal-single'

export function RevealOverlay() {
  const pull = useClawStore((state) => (state.flow === 'reveal' ? state.pull : null))
  const { finish, isBusy } = useFinishReveal()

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
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...spring.bouncy, damping: 18 }}
            // Mobile: a bottom sheet. Single sizes to its content (buttons end up at the bottom); multi keeps
            // the full height because its grid divides a definite height between rows instead of scrolling.
            className={`fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-2xl border border-border bg-card outline-none md:inset-4 md:rounded-2xl ${items.length === 1 ? 'max-h-[calc(100dvh-5rem)] overflow-y-auto' : 'top-20 overflow-hidden'}`}
          >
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
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
