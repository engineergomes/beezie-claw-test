import { NextResponse } from 'next/server'
import { createPull, MACHINES } from '@/lib/mock-data'

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  const qty = Number(body.qty)
  const machine = MACHINES.find((machine) => machine.id === body.machineId)
  const signature = typeof body.signature === 'string' ? body.signature : ''
  if (!machine || !signature || !Number.isInteger(qty) || qty < 1 || qty > 10) {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 })
  }
  return NextResponse.json(createPull(machine.id, qty, signature))
}
