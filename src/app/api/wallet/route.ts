import { NextResponse } from 'next/server'
import { getWallet } from '@/lib/mock-data'
export function GET() {
  try {
    return NextResponse.json(getWallet())
  } catch (error) {
    console.error('Failed to load wallet', error)

    return NextResponse.json({ error: 'Could not load wallet' }, { status: 500 })
  }
}
