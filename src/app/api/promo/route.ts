import { NextResponse } from 'next/server'
import { applyPromo } from '@/lib/mock-data'
import { readJsonObject } from '@/lib/request'

export async function POST(req: Request) {
  try {
    // TODO(quality): Require a string code.
    const body = await readJsonObject(req)
    if (!body) return NextResponse.json({ error: 'invalid request' }, { status: 400 })
    return NextResponse.json(applyPromo(String(body.code ?? '')))
  } catch (error) {
    console.error('Failed to apply promo', error)
    return NextResponse.json({ error: 'Could not apply promo' }, { status: 500 })
  }
}
