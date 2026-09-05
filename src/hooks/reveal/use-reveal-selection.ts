'use client'
import { useClawStore } from '@/lib/store'
import type { Item } from '@/lib/types'

/** Which revealed items are selected for swap, select/clear all, and the credit total. */
export function useRevealSelection(items: Item[]) {
  const selected = useClawStore((state) => state.selected)
  const toggle = useClawStore((state) => state.toggleSelect)
  const selectAll = useClawStore((state) => state.selectAll)
  const clear = useClawStore((state) => state.clearSelection)
  const allSelected = selected.length === items.length
  return {
    selected,
    isSelected: (id: string) => selected.includes(id),
    toggle,
    allSelected,
    toggleAll: () => (allSelected ? clear() : selectAll(items.map((item) => item.id))),
    total: items.filter((item) => selected.includes(item.id)).reduce((sum, item) => sum + item.swapValue, 0),
  }
}
