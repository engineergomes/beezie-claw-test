import type { PromoResult } from '@/lib/types'
import { postJson } from './http'

export const postPromo = (code: string) => postJson<PromoResult>('/api/promo', { code })
