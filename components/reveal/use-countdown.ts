import { useEffect, useState } from 'react'

// Floors at "0 min 00 sec" once expired; expiry has no further effect in this mock.
const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} sec`
}

export function useCountdown(expiresAt: string) {
  const end = new Date(expiresAt).getTime()
  const [left, setLeft] = useState(() => fmt(end - Date.now()))
  useEffect(() => {
    const id = setInterval(() => setLeft(fmt(end - Date.now())), 1000)
    return () => clearInterval(id)
  }, [end])
  return left
}
