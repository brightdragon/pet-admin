import type { Owner } from '../model/types'
import { delay, getDb, newId, saveDb, today } from '@/shared/api'

export type OwnerInput = Omit<Owner, 'id' | 'createdAt'>

export async function listOwners(): Promise<Owner[]> {
  await delay()
  return [...getDb().owners]
}

export async function getOwner(id: string): Promise<Owner | undefined> {
  await delay()
  return getDb().owners.find((o) => o.id === id)
}

export async function createOwner(input: OwnerInput): Promise<Owner> {
  await delay()
  const owner: Owner = { ...input, id: newId('o'), createdAt: today() }
  const db = getDb()
  saveDb({ ...db, owners: [...db.owners, owner] })
  return owner
}

export async function updateOwner(id: string, input: OwnerInput): Promise<Owner> {
  await delay()
  const db = getDb()
  const prev = db.owners.find((o) => o.id === id)
  if (!prev) throw new Error('회원을 찾을 수 없습니다.')
  const owner = { ...prev, ...input }
  saveDb({ ...db, owners: db.owners.map((o) => (o.id === id ? owner : o)) })
  return owner
}

/** 반려동물이 등록된 회원은 삭제할 수 없습니다. */
export async function deleteOwners(ids: string[]): Promise<void> {
  await delay()
  const db = getDb()
  const blocked = db.owners.filter((o) => ids.includes(o.id) && db.pets.some((p) => p.ownerId === o.id))
  if (blocked.length) {
    throw new Error(`반려동물이 등록된 회원은 삭제할 수 없습니다: ${blocked.map((o) => o.name).join(', ')}`)
  }
  saveDb({ ...db, owners: db.owners.filter((o) => !ids.includes(o.id)) })
}
