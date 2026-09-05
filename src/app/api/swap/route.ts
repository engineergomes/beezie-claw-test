import { NextResponse } from 'next/server'
import { getPull } from '@/lib/mock-data'
import { readJsonObject } from '@/lib/request'

export async function POST(req: Request) {
  try {
    // TODO: remember swapped pulls so a repeated request doesn't credit twice.
    const body = await readJsonObject(req)

    if (!body) return NextResponse.json({ error: 'invalid request' }, { status: 400 })

    const pull = typeof body.pullId === 'string' ? getPull(body.pullId) : undefined
    const ids = body.itemIds

    if (
      !pull ||
      !Array.isArray(ids) ||
      !ids.length ||
      ids.length > pull.items.length ||
      new Set(ids).size !== ids.length ||
      !ids.every((id) => typeof id === 'string' && pull.items.some((item) => item.id === id))
    )
      return NextResponse.json({ error: 'invalid request' }, { status: 400 })

    const swapped = pull.items.filter((item) => ids.includes(item.id))
    const credited = swapped.reduce((sum, item) => sum + item.swapValue, 0)

    return NextResponse.json({ ok: true, credited })
  } catch (error) {
    console.error('Failed to swap items', error)

    return NextResponse.json({ error: 'Could not swap items' }, { status: 500 })
  }
}
