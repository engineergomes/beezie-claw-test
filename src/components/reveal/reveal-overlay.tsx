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
  const { finish, busy } = useFinishReveal()
  if (!pull) return null
  const items = pull.items

  return (
    <Dialog.Root open onOpenChange={(isOpen) => { if (!isOpen) void finish(items) }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/90 backdrop-blur-lg" />
        <Dialog.Content asChild>
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={spring.bouncy}
            className="fixed inset-x-0 top-20 bottom-0 z-50 flex flex-col overflow-hidden rounded-t-2xl border border-border bg-card outline-none md:inset-4 md:rounded-2xl"
          >
            <Dialog.Title className="sr-only">Your pull</Dialog.Title>
            <Dialog.Description className="sr-only">{items.length === 1 ? 'You pulled one item.' : `You pulled ${items.length} items.`}</Dialog.Description>
            <Dialog.Close aria-label="Close" className="absolute top-4 right-4 z-10 rounded-md text-foreground/70 hover:text-foreground md:top-6 md:right-6">
              <X className="size-6" />
            </Dialog.Close>
            {items.length === 1 ? <RevealSingle item={items[0]} busy={busy} onFinish={finish} /> : <RevealMulti items={items} expiresAt={pull.expiresAt} busy={busy} onFinish={finish} />}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
