import type { FestivalStatus } from '../model/types'

/** 오늘 날짜 기준 축제 진행 상태 */
export function festivalStatus(f: { startDate: string; endDate: string }): FestivalStatus {
  const t = new Date().toISOString().slice(0, 10)
  if (t < f.startDate) return 'upcoming'
  if (t > f.endDate) return 'ended'
  return 'ongoing'
}
