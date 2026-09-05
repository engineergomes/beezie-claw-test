'use client'
import { useClawStore } from '@/lib/store'
import type { Item } from '@/lib/types'

/**
 * Selection state for the multi-item reveal.
 *
 * Tracks which of the revealed `items` are checked for swapping, exposes
 * `toggle`, `toggleAll` and `isSelected`, and computes `total`, the credit
 * the user would get for the current selection.
 */
export function useRevealSelection(items: Item[]) {
  const selected = useClawStore((state) => state.selected)
  const toggle = useClawStore((state) => state.toggleSelect)
  const selectAll = useClawStore((state) => state.selectAll)
  const clear = useClawStore((state) => state.clearSelection)
  const isAllSelected = selected.length === items.length
  const selectedItems = items.filter((item) => selected.includes(item.id))
  const total = selectedItems.reduce((sum, item) => sum + item.swapValue, 0)

  const isSelected = (id: string) => selected.includes(id)
  const toggleAll = () => (isAllSelected ? clear() : selectAll(items.map((item) => item.id)))

  return {
    selected,
    isSelected,
    toggle,
    isAllSelected,
    toggleAll,
    total,
  }
}
