import type { Place, PlaceKind } from '../model/types'
import { validateKoreaCoords, validateOptionalUrl } from '@/shared/lib'
import { delay, getDb, newId, saveDb, today } from '@/shared/api'

export type PlaceInput = Omit<Place, 'id' | 'createdAt' | 'updatedAt'>

/** 병원 또는 약국 목록 (이름순) */
export async function listPlaces(kind: PlaceKind): Promise<Place[]> {
  await delay()
  return getDb()
    .places.filter((p) => p.kind === kind)
    .sort((a, b) => a.name.localeCompare(b.name, 'ko'))
}

/** 사용자 화면(지도/목록)에 노출할 위치만 */
export async function listVisiblePlaces(kind: PlaceKind): Promise<Place[]> {
  return (await listPlaces(kind)).filter((p) => p.visible)
}

function check(input: PlaceInput) {
  if (!input.name.trim()) throw new Error('이름을 입력하세요.')
  if (!input.address.trim()) throw new Error('주소를 입력하세요.')
  const e = validateKoreaCoords(input.lat, input.lng) ?? validateOptionalUrl(input.homepage)
  if (e) throw new Error(e)
}

function normalize(input: PlaceInput): PlaceInput {
  return { ...input, tags: [...new Set(input.tags.map((t) => t.trim()).filter(Boolean))] }
}

export async function createPlace(input: PlaceInput): Promise<Place> {
  await delay()
  check(input)
  const place: Place = { ...normalize(input), id: newId('pl'), createdAt: today(), updatedAt: today() }
  const db = getDb()
  saveDb({ ...db, places: [...db.places, place] })
  return place
}

export async function updatePlace(id: string, input: Partial<PlaceInput>): Promise<Place> {
  await delay()
  const db = getDb()
  const prev = db.places.find((p) => p.id === id)
  if (!prev) throw new Error('찾을 수 없습니다.')
  const place = { ...prev, ...normalize({ ...prev, ...input }), updatedAt: today() }
  check(place)
  saveDb({ ...db, places: db.places.map((p) => (p.id === id ? place : p)) })
  return place
}

export async function deletePlaces(ids: string[]): Promise<void> {
  await delay()
  const db = getDb()
  saveDb({ ...db, places: db.places.filter((p) => !ids.includes(p.id)) })
}
