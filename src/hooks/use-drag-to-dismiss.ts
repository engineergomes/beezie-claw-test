'use client'
import { useDragControls, type PanInfo } from 'motion/react'
import type { PointerEvent } from 'react'

const DISMISS_OFFSET = 120
const DISMISS_VELOCITY = 600

/**
 * Bottom-sheet drag on phones. Spread `sheet` on the `motion.div` that is the sheet and `handle`
 * on the grip. Dragging starts from the grip, or from anywhere on the sheet when the touched
 * spot has no scrollable ancestor inside it, so lists keep their native scroll. Releasing past
 * the offset or with a downward flick calls `onDismiss`; otherwise the sheet springs back.
 * Above the md breakpoint nothing is draggable.
 */
export function useDragToDismiss(onDismiss: () => void) {
  const controls = useDragControls()

  const start = (event: PointerEvent) => {
    // matchMedia is missing in jsdom; treat that as a phone so tests exercise the drag path.
    if (window.matchMedia?.('(max-width: 767px)').matches ?? true) controls.start(event)
  }

  return {
    handle: { onPointerDown: start },
    sheet: {
      drag: 'y' as const,
      dragControls: controls,
      dragListener: false,
      dragConstraints: { top: 0 },
      dragElastic: { top: 0, bottom: 0.5 },
      dragSnapToOrigin: true,
      onDragEnd: (_: unknown, info: PanInfo) => {
        if (info.offset.y > DISMISS_OFFSET || info.velocity.y > DISMISS_VELOCITY) onDismiss()
      },
      onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
        if (!hasScrollableAncestor(event.target as HTMLElement, event.currentTarget)) start(event)
      },
    },
  }
}

function hasScrollableAncestor(element: HTMLElement | null, root: HTMLElement) {
  for (; element && element !== root; element = element.parentElement) {
    if (
      element.scrollHeight > element.clientHeight &&
      /auto|scroll/.test(getComputedStyle(element).overflowY)
    ) {
      return true
    }
  }

  return false
}
