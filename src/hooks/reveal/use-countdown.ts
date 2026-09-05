import { useEffect, useState } from 'react'

// Floors at "0 min 00 sec" once expired; expiry has no further effect in this mock.
const formatRemaining = (ms: number) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))

  return `${Math.floor(totalSeconds / 60)} min ${String(totalSeconds % 60).padStart(2, '0')} sec`
}

/**
 * A ticking "time left" string for the reveal footer.
 *
 * Counts down to `expiresAt` once per second and returns it formatted as
 * "M min SS sec". Stops at "0 min 00 sec".
 */
export function useCountdown(expiresAt: string) {
  const end = new Date(expiresAt).getTime()
  const [left, setLeft] = useState(() => formatRemaining(end - Date.now()))

  useEffect(() => {
    const id = setInterval(() => setLeft(formatRemaining(end - Date.now())), 1000)

    return () => clearInterval(id)
  }, [end])

  return left
}
