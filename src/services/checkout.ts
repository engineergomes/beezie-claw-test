import {
  MAX_QUANTITY,
  PAYMENT_METHODS,
  type PaymentMethod,
  type PendingPull,
  type PrepareStage,
} from '@/types'

// Mock of the Solana checkout. Real one, same shape:
//   external wallet → build tx (recentBlockhash) → wallet.signTransaction → sendRawTransaction
//                   → confirmTransaction({ signature, blockhash, lastValidBlockHeight }, 'confirmed')
//   beezie/card     → server-side charge, no popup.
// Resolves with the payment signature the backend needs to fulfil the pull.
const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)

    const onAbort = () => {
      clearTimeout(id)
      reject(signal?.reason)
    }
    const id = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)

    signal?.addEventListener('abort', onAbort, { once: true })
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

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== ''

/** True when a value read from storage is a complete, in-range pending pull. */
function isPendingPull(value: unknown): value is PendingPull {
  if (!value || typeof value !== 'object') return false

  const { signature, machineId, quantity, paymentMethod } = value as Record<string, unknown>
  const hasIds = isNonEmptyString(signature) && isNonEmptyString(machineId)
  const hasQuantity =
    typeof quantity === 'number' &&
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= MAX_QUANTITY
  const hasMethod = PAYMENT_METHODS.includes(paymentMethod as PaymentMethod)

  return hasIds && hasQuantity && hasMethod
}

export function readPending(): PendingPull | null {
  if (pendingFallback) return pendingFallback

  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : null

    return isPendingPull(parsed) ? parsed : null
  } catch {
    return null
  }
}
