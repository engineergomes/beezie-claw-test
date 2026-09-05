import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { PreparingModal } from '@/components/payment/preparing/preparing-modal'
import { ITEMS } from '@/lib/mock-data'
import { useClawStore } from '@/lib/store'
import { topItemsOptions } from '@/services/items'

const wrap = (ui: React.ReactElement) => {
  const client = new QueryClient()

  client.setQueryData(topItemsOptions.queryKey, ITEMS.slice(0, 3))

  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

describe('PreparingModal', () => {
  beforeEach(() => useClawStore.getState().reset())

  it('is hidden unless preparing', () => {
    wrap(<PreparingModal />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the carousel, Do Not Refresh and a close button only while signing', () => {
    useClawStore.getState().startPreparing('signing')
    wrap(<PreparingModal />)
    expect(screen.getByRole('dialog', { name: 'What you can pull' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Do Not Refresh/ })).toBeDisabled()
    expect(screen.getByText(/Approx market value/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
    expect(screen.getByText('Confirm the transaction in your wallet.')).toBeInTheDocument()
  })

  it('locks once the payment is sent and reports the stage', () => {
    useClawStore.getState().startPreparing('confirming')
    wrap(<PreparingModal />)
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
    expect(screen.getByText('Confirming your payment on Solana…')).toBeInTheDocument()
  })
})
