import { NextResponse } from 'next/server'
import { finishPull } from '@/lib/mock-data'

/** Called when the reveal closes (swap or keep): drops the pull's items into the recent feed. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  const pullId = typeof body.pullId === 'string' ? body.pullId : ''
  if (!pullId) return NextResponse.json({ error: 'invalid request' }, { status: 400 })
  return NextResponse.json({ recorded: finishPull(pullId) })
}
