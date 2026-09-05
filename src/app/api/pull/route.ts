import { NextResponse } from 'next/server'
import { createPull, MACHINES } from '@/lib/mock-data'
import { readJsonObject } from '@/lib/request'

export async function POST(req: Request) {
  try {
    // TODO(quality): Validate paymentMethod, active status and a shared domain qty limit.
    const body = await readJsonObject(req)
    if (!body) return NextResponse.json({ error: 'invalid request' }, { status: 400 })
    const qty = Number(body.qty)
    const machine = MACHINES.find((machine) => machine.id === body.machineId)
    const signature = typeof body.signature === 'string' ? body.signature : ''
    if (!machine || !signature || !Number.isInteger(qty) || qty < 1 || qty > 10) {
      return NextResponse.json({ error: 'invalid request' }, { status: 400 })
    }
    return NextResponse.json(createPull(machine.id, qty, signature))
  } catch (error) {
    console.error('Failed to create pull', error)
    return NextResponse.json({ error: 'Could not create pull' }, { status: 500 })
  }
}
