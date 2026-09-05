import { QueryClient } from '@tanstack/react-query'

function make() {
  return new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } },
  })
}

let browserClient: QueryClient | undefined

export function getQueryClient() {
  if (typeof window === 'undefined') return make()

  return (browserClient ??= make())
}
