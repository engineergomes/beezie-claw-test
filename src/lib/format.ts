export const usd = (value: number) => `$${value.toLocaleString('en-US')}`
export const pct = (value: number) => `${value.toFixed(2)}%`
export const computeTotal = (price: number, qty: number, discount = 0) => Math.round(price * qty * (1 - discount))
