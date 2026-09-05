import { useEffect, useRef, useState } from 'react'

const IDLE_MS = 700

/**
 * Marks a scroll box while it is scrolling.
 *
 * Spread the result onto the scrolling element: it sets `data-scrolling` on
 * scroll and removes it after 700ms of inactivity, so CSS can show the
 * scrollbar only while the user is actually scrolling.
 */
export function useScrolling() {
  const [scrolling, setScrolling] = useState(false)
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(idle.current), [])
  const onScroll = () => {
    setScrolling(true)
    clearTimeout(idle.current)
    idle.current = setTimeout(() => setScrolling(false), IDLE_MS)
  }
  return { onScroll, 'data-scrolling': scrolling || undefined }
}
