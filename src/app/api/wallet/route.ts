import { NextResponse } from 'next/server'
import { getWallet } from '@/lib/mock-data'
export function GET() { return NextResponse.json(getWallet()) }
