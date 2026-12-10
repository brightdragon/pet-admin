import type { FestivalStatus } from '@/shared/api'

export type { Festival, FestivalStatus } from '@/shared/api'

export const FESTIVAL_STATUS_LABEL: Record<FestivalStatus, string> = { upcoming: '예정', ongoing: '진행중', ended: '종료' }
