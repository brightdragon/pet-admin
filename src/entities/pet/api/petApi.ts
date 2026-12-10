import type { Pet } from '../model/types'
import { delay, getDb, newId, saveDb, today } from '@/shared/api'

export type PetInput = Omit<Pet, 'id' | 'createdAt'>

export async function listPets(): Promise<Pet[]> {
  await delay()
  return [...getDb().pets]
}

export async function getPet(id: string): Promise<Pet | undefined> {
  await delay()
  return getDb().pets.find((p) => p.id === id)
}

export async function createPet(input: PetInput): Promise<Pet> {
  await delay()
  const pet: Pet = { ...input, id: newId('p'), createdAt: today() }
  const db = getDb()
  saveDb({ ...db, pets: [...db.pets, pet] })
  return pet
}

export async function updatePet(id: string, input: PetInput): Promise<Pet> {
  await delay()
  const db = getDb()
  const prev = db.pets.find((p) => p.id === id)
  if (!prev) throw new Error('반려동물을 찾을 수 없습니다.')
  const pet = { ...prev, ...input }
  saveDb({ ...db, pets: db.pets.map((p) => (p.id === id ? pet : p)) })
  return pet
}

export async function deletePets(ids: string[]): Promise<void> {
  await delay()
  const db = getDb()
  // 반려동물을 삭제하면 해당 진료·접종 기록도 함께 삭제합니다.
  saveDb({
    ...db,
    pets: db.pets.filter((p) => !ids.includes(p.id)),
    records: db.records.filter((r) => !ids.includes(r.petId)),
  })
}
