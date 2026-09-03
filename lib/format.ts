export const usd = (n: number) => `$${n.toLocaleString('en-US')}`
export const pct = (n: number) => `${n.toFixed(2)}%`
export const computeTotal = (price: number, qty: number, discount = 0) => Math.round(price * qty * (1 - discount))
