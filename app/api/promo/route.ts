import { NextResponse } from 'next/server'
import { applyPromo } from '@/lib/mock-data'

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  return NextResponse.json(applyPromo(String(body.code ?? '')))
}
