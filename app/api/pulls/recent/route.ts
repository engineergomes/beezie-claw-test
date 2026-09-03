import { NextResponse } from 'next/server'
import { getRecentPulls } from '@/lib/mock-data'
export function GET() { return NextResponse.json(getRecentPulls()) }
