import type { EventLink } from '../model/types'
import { validatePlatformUrl } from '../lib/platformUrl'
import { delay, getDb, newId, saveDb, today } from '@/shared/api'

export type EventLinkInput = Pick<EventLink, 'platform' | 'title' | 'url' | 'visible'>

const byOrder = (a: EventLink, b: EventLink) => a.order - b.order

/** 노출 순서대로 */
export async function listEventLinks(): Promise<EventLink[]> {
  await delay()
  return [...getDb().eventLinks].sort(byOrder)
}

/** 사용자 화면(이벤트 컨텐츠 영역)에 노출할 링크만 노출 순서대로 반환 */
export async function listVisibleEventLinks(): Promise<EventLink[]> {
  return (await listEventLinks()).filter((l) => l.visible)
}

function check(input: EventLinkInput) {
  const error = validatePlatformUrl(input.platform, input.url)
  if (error) throw new Error(error)
}

export async function createEventLink(input: EventLinkInput): Promise<EventLink> {
  await delay()
  check(input)
  const db = getDb()
  // 새 링크는 맨 뒤에 붙습니다.
  const order = Math.max(0, ...db.eventLinks.map((l) => l.order)) + 1
  const link: EventLink = { ...input, url: input.url.trim(), id: newId('e'), order, createdAt: today(), updatedAt: today() }
  saveDb({ ...db, eventLinks: [...db.eventLinks, link] })
  return link
}

export async function updateEventLink(id: string, input: Partial<EventLinkInput>): Promise<EventLink> {
  await delay()
  const db = getDb()
  const prev = db.eventLinks.find((l) => l.id === id)
  if (!prev) throw new Error('링크를 찾을 수 없습니다.')
  const link = { ...prev, ...input, updatedAt: today() }
  link.url = link.url.trim()
  check(link)
  saveDb({ ...db, eventLinks: db.eventLinks.map((l) => (l.id === id ? link : l)) })
  return link
}

/** 노출 ON/OFF 전환 */
export function setEventLinkVisible(id: string, visible: boolean) {
  return updateEventLink(id, { visible })
}

export async function deleteEventLinks(ids: string[]): Promise<void> {
  await delay()
  const db = getDb()
  saveDb({ ...db, eventLinks: db.eventLinks.filter((l) => !ids.includes(l.id)) })
}

/**
 * 노출 순서 저장.
 * visibleIds: 노출(ON) 링크 id를 원하는 순서대로 나열한 배열.
 * ON 링크가 1번부터 차례로 번호를 받고, OFF 링크는 기존 순서를 유지한 채 그 뒤로 밀립니다.
 */
export async function reorderEventLinks(visibleIds: string[]): Promise<void> {
  await delay()
  const db = getDb()
  const sorted = [...db.eventLinks].sort(byOrder)
  const visible = visibleIds.map((id) => sorted.find((l) => l.id === id && l.visible))
  if (visible.some((l) => !l) || visible.length !== sorted.filter((l) => l.visible).length) {
    throw new Error('목록이 변경되었습니다. 새로고침 후 다시 시도하세요.')
  }
  const rest = sorted.filter((l) => !visibleIds.includes(l.id))
  const next = [...(visible as EventLink[]), ...rest].map((l, i) => ({ ...l, order: i + 1 }))
  saveDb({ ...db, eventLinks: next })
}
