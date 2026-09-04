import { NextResponse } from 'next/server'
import { createPull, MACHINES, recordPulls } from '@/lib/mock-data'

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  const qty = Number(body.qty)
  const machine = MACHINES.find((machine) => machine.id === body.machineId)
  if (!machine || !Number.isInteger(qty) || qty < 1 || qty > 10) {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 })
  }
  const result = createPull(machine.id, qty)
  recordPulls(result.items)
  return NextResponse.json(result)
}
