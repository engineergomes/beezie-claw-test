import { NextResponse } from 'next/server'
import { getMachines } from '@/lib/mock-data'
export function GET() {
  try {
    return NextResponse.json(getMachines())
  } catch (error) {
    console.error('Failed to load machines', error)

    return NextResponse.json({ error: 'Could not load machines' }, { status: 500 })
  }
}
