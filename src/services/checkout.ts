import type { PaymentMethod, PrepareStage } from '@/lib/types'

// ponytail: mock of the Solana checkout. Real one, same shape:
//   external wallet → build tx (recentBlockhash) → wallet.signTransaction → sendRawTransaction
//                   → confirmTransaction({ signature, blockhash, lastValidBlockHeight }, 'confirmed')
//   beezie/card     → server-side charge, no popup.
// Resolves with the payment signature the backend needs to fulfil the pull.
// TODO(quality): Reject an already-aborted signal and remove its listener on normal settlement;
// test both early cancellation and cancellation between signing and confirming.
const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(id)
        reject(signal.reason)
      },
      { once: true },
    )
  })

export async function payWithWallet(
  method: PaymentMethod,
  onStage: (stage: PrepareStage) => void,
  signal?: AbortSignal,
): Promise<string> {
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
// TODO(quality): Reuse PullRequest instead of maintaining an identical persisted request shape.
export type PendingPull = {
  machineId: string
  qty: number
  paymentMethod: PaymentMethod
  signature: string
}

// When storage is blocked the paid request lives here so Retry still works until reload; durable recovery needs the backend.
let pendingFallback: PendingPull | null = null

export function savePending(pending: PendingPull): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(pending))
    pendingFallback = null
    return true
  } catch {
    pendingFallback = pending
    return false
  }
}

export function clearPending() {
  pendingFallback = null
  try {
    localStorage.removeItem(KEY)
  } catch {}
}

export function readPending(): PendingPull | null {
  if (pendingFallback) return pendingFallback
  try {
    const raw = localStorage.getItem(KEY)
    const pending = raw ? (JSON.parse(raw) as Partial<PendingPull>) : null
    return pending &&
      typeof pending.signature === 'string' &&
      pending.signature.trim() &&
      typeof pending.machineId === 'string' &&
      pending.machineId.trim() &&
      typeof pending.qty === 'number' &&
      Number.isInteger(pending.qty) &&
      pending.qty >= 1 &&
      pending.qty <= 10 &&
      (pending.paymentMethod === 'beezie' || pending.paymentMethod === 'external' || pending.paymentMethod === 'card')
      ? (pending as PendingPull)
      : null
  } catch {
    return null
  }
}
