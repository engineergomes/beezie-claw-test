import type { PaymentMethod, PrepareStage } from '@/lib/types'

// ponytail: mock of the Solana checkout. Real one, same shape:
//   external wallet → build tx (recentBlockhash) → wallet.signTransaction → sendRawTransaction
//                   → confirmTransaction({ signature, blockhash, lastValidBlockHeight }, 'confirmed')
//   beezie/card     → server-side charge, no popup.
// Resolves with the payment signature the backend needs to fulfil the pull.
const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => { clearTimeout(id); reject(signal.reason) }, { once: true })
  })

export async function payWithWallet(method: PaymentMethod, onStage: (stage: PrepareStage) => void, signal?: AbortSignal): Promise<string> {
  if (method === 'external') {
    onStage('signing')
    await wait(1500, signal) // extension popup
  }
  onStage('confirming')
  await wait(method === 'external' ? 2000 : 800, signal)
  return `sig-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

// The signature is the only link between the payment and the pull. Once it exists, keep it until
// the pull result is back, so a reload can resume instead of orphaning the payment.
const KEY = 'beezie.pendingPull'
export type PendingPull = { machineId: string; qty: number; paymentMethod: PaymentMethod; signature: string }

export const savePending = (pending: PendingPull) => { try { localStorage.setItem(KEY, JSON.stringify(pending)) } catch {} }
export const clearPending = () => { try { localStorage.removeItem(KEY) } catch {} }
export function readPending(): PendingPull | null {
  try {
    const raw = localStorage.getItem(KEY)
    const pending = raw ? (JSON.parse(raw) as Partial<PendingPull>) : null
    return pending && typeof pending.signature === 'string' && typeof pending.machineId === 'string' ? (pending as PendingPull) : null
  } catch { return null }
}
