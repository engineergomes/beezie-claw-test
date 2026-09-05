import { NextResponse } from 'next/server'
import { getRecentPulls } from '@/lib/mock-data'
export function GET() {
  try {
    return NextResponse.json(getRecentPulls())
  } catch (error) {
    console.error('Failed to load recent pulls', error)

    return NextResponse.json({ error: 'Could not load recent pulls' }, { status: 500 })
  }
}
