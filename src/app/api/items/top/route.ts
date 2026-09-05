import { NextResponse } from 'next/server'
import { getTopItems } from '@/lib/mock-data'
export function GET() {
  try {
    return NextResponse.json(getTopItems())
  } catch (error) {
    console.error('Failed to load top items', error)

    return NextResponse.json({ error: 'Could not load top items' }, { status: 500 })
  }
}
