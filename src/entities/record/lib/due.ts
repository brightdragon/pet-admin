export type DueStatus = 'overdue' | 'soon' | 'ok'

/** 다가오는 접종으로 볼 기간(일) */
export const DUE_SOON_DAYS = 30

function daysUntil(date: string): number {
  const d = new Date(`${date}T00:00:00`)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.round((d.getTime() - now.getTime()) / 86_400_000)
}

/** 다음 접종일 기준 상태: 지남 / 30일 이내 / 여유 */
export function dueStatus(nextDueDate: string): DueStatus | null {
  if (!nextDueDate) return null
  const days = daysUntil(nextDueDate)
  if (days < 0) return 'overdue'
  if (days <= DUE_SOON_DAYS) return 'soon'
  return 'ok'
}

export function dueLabel(nextDueDate: string): string {
  const days = daysUntil(nextDueDate)
  if (days < 0) return `${-days}일 지남`
  if (days === 0) return '오늘'
  return `D-${days}`
}

/**
 * 챙겨야 할 접종 목록: 반려동물·백신별 가장 최근 접종만 보고,
 * 다음 접종일이 지났거나 30일 이내인 것을 예정일 순으로 반환합니다.
 * (같은 백신을 다시 맞았으면 이전 기록의 예정일은 무시)
 */
export function pendingVaccinations<T extends { petId: string; type: string; title: string; date: string; nextDueDate: string }>(
  records: T[],
): T[] {
  const latest = new Map<string, T>()
  for (const r of records) {
    if (r.type !== 'vaccination') continue
    const key = `${r.petId}::${r.title.trim()}`
    const prev = latest.get(key)
    if (!prev || r.date > prev.date) latest.set(key, r)
  }
  return [...latest.values()]
    .filter((r) => {
      const s = dueStatus(r.nextDueDate)
      return s === 'overdue' || s === 'soon'
    })
    .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate))
}
