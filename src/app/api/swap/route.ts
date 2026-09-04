import { NextResponse } from 'next/server'
import { ITEMS } from '@/lib/mock-data'

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  const ids: string[] = Array.isArray(body.itemIds) ? body.itemIds : []
  const credited = ids.reduce((sum, id) => sum + (ITEMS.find((item) => item.id === id)?.swapValue ?? 0), 0)
  return NextResponse.json({ ok: true, credited })
}
