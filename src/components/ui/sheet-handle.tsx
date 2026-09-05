import type { ComponentProps } from 'react'

/** Grip at the top of a phone bottom sheet. Hidden above md, where the same dialog is a centered modal. */
export function SheetHandle(props: ComponentProps<'div'>) {
  return (
    <div aria-hidden className="shrink-0 cursor-grab touch-none py-3 md:hidden" {...props}>
      <span className="mx-auto block h-1.5 w-10 rounded-full bg-border-strong" />
    </div>
  )
}
