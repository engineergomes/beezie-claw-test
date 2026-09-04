import { QueryClient, isServer } from '@tanstack/react-query'

function make() {
  return new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } } })
}

let browserClient: QueryClient | undefined

export function getQueryClient() {
  if (isServer) return make()
  return (browserClient ??= make())
}
