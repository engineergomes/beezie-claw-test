import { NextResponse } from 'next/server'
import { createPull, MACHINES } from '@/lib/mock-data'
import { readJsonObject } from '@/lib/request'
import { MAX_QUANTITY } from '@/types'

export async function POST(req: Request) {
  try {
    // TODO: also check paymentMethod and that the machine is active.
    const body = await readJsonObject(req)

    if (!body) return NextResponse.json({ error: 'invalid request' }, { status: 400 })

    const quantity = Number(body.quantity)
    const machine = MACHINES.find((machine) => machine.id === body.machineId)
    const signature = typeof body.signature === 'string' ? body.signature : ''

    if (
      !machine ||
      !signature ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    ) {
      return NextResponse.json({ error: 'invalid request' }, { status: 400 })
    }

    return NextResponse.json(createPull(machine.id, quantity, signature))
  } catch (error) {
    console.error('Failed to create pull', error)

    return NextResponse.json({ error: 'Could not create pull' }, { status: 500 })
  }
}
