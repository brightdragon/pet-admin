import type { Festival } from '../model/types'
import { festivalStatus } from '../lib/festivalStatus'
import { validateKoreaCoords, validateOptionalUrl } from '@/shared/lib'
import { delay, getDb, newId, saveDb, today } from '@/shared/api'

export type FestivalInput = Omit<Festival, 'id' | 'createdAt' | 'updatedAt'>

/** 시작일 최신순 */
export async function listFestivals(): Promise<Festival[]> {
  await delay()
  return [...getDb().festivals].sort((a, b) => b.startDate.localeCompare(a.startDate))
}

/**
 * 사용자 화면에 노출할 축제: 노출 ON이고 아직 끝나지 않은 축제를 시작일 순으로.
 * (종료된 축제는 ON이어도 자동으로 빠집니다)
 */
export async function listVisibleFestivals(): Promise<Festival[]> {
  return (await listFestivals())
    .filter((f) => f.visible && festivalStatus(f) !== 'ended')
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
}

function check(input: FestivalInput) {
  if (!input.title.trim()) throw new Error('축제명을 입력하세요.')
  if (!input.startDate || !input.endDate) throw new Error('기간을 입력하세요.')
  if (input.endDate < input.startDate) throw new Error('종료일은 시작일 이후여야 합니다.')
  // 좌표는 선택 입력이지만, 입력했다면 둘 다 올바라야 합니다.
  if (input.lat !== null || input.lng !== null) {
    const e = validateKoreaCoords(input.lat, input.lng)
    if (e) throw new Error(e)
  }
  const e = validateOptionalUrl(input.linkUrl) ?? validateOptionalUrl(input.imageUrl)
  if (e) throw new Error(e)
}

export async function createFestival(input: FestivalInput): Promise<Festival> {
  await delay()
  check(input)
  const f: Festival = { ...input, id: newId('f'), createdAt: today(), updatedAt: today() }
  const db = getDb()
  saveDb({ ...db, festivals: [...db.festivals, f] })
  return f
}

export async function updateFestival(id: string, input: Partial<FestivalInput>): Promise<Festival> {
  await delay()
  const db = getDb()
  const prev = db.festivals.find((f) => f.id === id)
  if (!prev) throw new Error('축제를 찾을 수 없습니다.')
  const f = { ...prev, ...input, updatedAt: today() }
  check(f)
  saveDb({ ...db, festivals: db.festivals.map((x) => (x.id === id ? f : x)) })
  return f
}

export async function deleteFestivals(ids: string[]): Promise<void> {
  await delay()
  const db = getDb()
  saveDb({ ...db, festivals: db.festivals.filter((f) => !ids.includes(f.id)) })
}
