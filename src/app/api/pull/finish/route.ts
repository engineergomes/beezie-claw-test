import { NextResponse } from 'next/server'
import { finishPull } from '@/lib/mock-data'
import { readJsonObject } from '@/lib/request'

/** Called when the reveal closes (swap or keep): drops the pull's items into the recent feed. */
export async function POST(req: Request) {
  try {
    const body = await readJsonObject(req)

    if (!body) return NextResponse.json({ error: 'invalid request' }, { status: 400 })

    const pullId = typeof body.pullId === 'string' ? body.pullId : ''

    if (!pullId) return NextResponse.json({ error: 'invalid request' }, { status: 400 })

    return NextResponse.json({ recorded: finishPull(pullId) })
  } catch (error) {
    console.error('Failed to finish pull', error)

    return NextResponse.json({ error: 'Could not finish pull' }, { status: 500 })
  }
}
