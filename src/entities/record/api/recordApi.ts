import type { HealthRecord } from '../model/types'
import { delay, getDb, newId, saveDb, today } from '@/shared/api'

export type RecordInput = Omit<HealthRecord, 'id' | 'createdAt'>

/** petId를 주면 해당 반려동물의 기록만 반환합니다. 최신 날짜순. */
export async function listRecords(petId?: string): Promise<HealthRecord[]> {
  await delay()
  return getDb()
    .records.filter((r) => !petId || r.petId === petId)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export async function createRecord(input: RecordInput): Promise<HealthRecord> {
  await delay()
  const record: HealthRecord = { ...normalize(input), id: newId('r'), createdAt: today() }
  const db = getDb()
  saveDb({ ...db, records: [...db.records, record] })
  return record
}

export async function updateRecord(id: string, input: RecordInput): Promise<HealthRecord> {
  await delay()
  const db = getDb()
  const prev = db.records.find((r) => r.id === id)
  if (!prev) throw new Error('기록을 찾을 수 없습니다.')
  const record = { ...prev, ...normalize(input) }
  saveDb({ ...db, records: db.records.map((r) => (r.id === id ? record : r)) })
  return record
}

export async function deleteRecords(ids: string[]): Promise<void> {
  await delay()
  const db = getDb()
  saveDb({ ...db, records: db.records.filter((r) => !ids.includes(r.id)) })
}

/** 진료 기록에는 다음 접종일이 없도록 정리 */
function normalize(input: RecordInput): RecordInput {
  return input.type === 'vaccination' ? input : { ...input, nextDueDate: '' }
}
