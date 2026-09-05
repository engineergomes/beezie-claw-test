import type { PromoResult } from '@/types'
import { postJson } from './http'

export const postPromo = (code: string) => postJson<PromoResult>('/api/promo', { code })
