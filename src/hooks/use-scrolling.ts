import { useEffect, useRef, useState } from 'react'

const IDLE_MS = 700

/** Props for a scroll box: `data-scrolling` is set while it scrolls and dropped after a short idle. */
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
