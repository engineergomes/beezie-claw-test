'use client'
import { useQuery } from '@tanstack/react-query'
import { machinesOptions } from '@/lib/api'

export function ClawPage() {
  const { data: machines } = useQuery(machinesOptions)
  return <pre className="p-6 text-xs">{JSON.stringify(machines?.map((m) => m.name), null, 2)}</pre>
}
