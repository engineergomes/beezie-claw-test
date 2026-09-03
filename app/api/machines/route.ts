import { NextResponse } from 'next/server'
import { getMachines } from '@/lib/mock-data'
export function GET() { return NextResponse.json(getMachines()) }
