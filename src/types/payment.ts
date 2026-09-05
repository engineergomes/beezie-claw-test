export type Wallet = { beezie: number; external: number }
export type PaymentMethod = 'beezie' | 'external' | 'card'
// signing: wallet popup open · confirming: tx sent, waiting for the chain · fulfilling: paid, backend drawing items
export type PrepareStage = 'signing' | 'confirming' | 'fulfilling'
export type PromoResult = { valid: true; code: string; discount: number } | { valid: false }
