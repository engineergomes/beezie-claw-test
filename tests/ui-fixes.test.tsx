import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import { animate, useReducedMotion } from 'motion/react'
import { expect, it, vi } from 'vitest'
import { RecentPulls } from '@/components/claw/recent-pulls'
import { CountUp } from '@/components/ui/count-up'
import { useScrolling } from '@/hooks/use-scrolling'
import { ITEMS } from '@/lib/mock-data'
import { recentPullsOptions } from '@/services/pulls'

vi.mock('motion/react', async (original) => ({
  ...(await original<typeof import('motion/react')>()),
  useInView: () => true,
  useReducedMotion: vi.fn(() => true),
  animate: vi.fn(() => ({ stop: vi.fn() })),
}))

it('shows final CountUp values without a tween under reduced motion', async () => {
  const { rerender } = render(<CountUp value={100} />)

  await waitFor(() => expect(screen.getByText('$100')).toBeInTheDocument())
  rerender(<CountUp value={200} />)
  await waitFor(() => expect(screen.getByText('$200')).toBeInTheDocument())
  expect(animate).not.toHaveBeenCalled()
  vi.mocked(useReducedMotion).mockReturnValueOnce(false)
  rerender(<CountUp value={300} />)
  expect(animate).toHaveBeenCalled()
})

it('clears a pending scroll timeout when the scroll box unmounts', () => {
  vi.useFakeTimers()

  try {
    const { result, unmount } = renderHook(useScrolling)

    act(() => result.current.onScroll())
    expect(result.current['data-scrolling']).toBe(true)
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  } finally {
    vi.useRealTimers()
  }
})

it('renders the initial feed, later arrivals and replacement batches', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  const first = { id: 'first', item: ITEMS[0], user: 'First user', at: '2026-09-04T00:00:00Z' }
  const second = { ...first, id: 'second', user: 'Second user' }

  client.setQueryData(recentPullsOptions.queryKey, [])
  render(
    <QueryClientProvider client={client}>
      <RecentPulls />
    </QueryClientProvider>,
  )
  act(() => {
    client.setQueryData(recentPullsOptions.queryKey, [first])
  })
  await waitFor(() => expect(screen.getByText('First user')).toBeInTheDocument())
  act(() => {
    client.setQueryData(recentPullsOptions.queryKey, [second, first])
  })
  await waitFor(() => expect(screen.getByText('Second user')).toBeInTheDocument())
  act(() => {
    client.setQueryData(recentPullsOptions.queryKey, [second])
  })
  await waitFor(() => expect(screen.queryByText('First user')).toBeNull())
})
