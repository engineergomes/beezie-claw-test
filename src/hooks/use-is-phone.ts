'use client'
import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 767px)'

// Optional chaining: jsdom has no matchMedia.
const subscribe = (onChange: () => void) => {
  const mediaQueryList = window.matchMedia?.(QUERY)

  mediaQueryList?.addEventListener('change', onChange)

  return () => mediaQueryList?.removeEventListener('change', onChange)
}

/** True below the md breakpoint, where dialogs become bottom sheets. False on the server. */
export function useIsPhone() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(QUERY).matches ?? false,
    () => false,
  )
}
