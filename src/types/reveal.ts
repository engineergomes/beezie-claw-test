/** Leaves the reveal: swap the given items (empty = keep everything), then record the pull. */
export type FinishReveal = (swapIds?: string[]) => Promise<void>
