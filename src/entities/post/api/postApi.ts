import type { BoardType, Comment, ContentStatus, Post } from '../model/types'
import { delay, getDb, newId, saveDb, today } from '@/shared/api'

export type PostWithCount = Post & { commentCount: number }

/** 게시글 목록: 상단 고정 먼저, 그다음 최신순 */
export async function listPosts(): Promise<PostWithCount[]> {
  await delay()
  const db = getDb()
  return db.posts
    .map((p) => ({ ...p, commentCount: db.comments.filter((c) => c.postId === p.id).length }))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt))
}

export async function getPost(id: string): Promise<Post | undefined> {
  await delay()
  return getDb().posts.find((p) => p.id === id)
}

export interface AdminPostInput {
  board: BoardType
  title: string
  content: string
  pinned: boolean
}

/** 관리자 글 작성 (공지 등) */
export async function createAdminPost(input: AdminPostInput, adminName: string): Promise<Post> {
  await delay()
  const post: Post = {
    ...input,
    id: newId('post'),
    authorId: 'admin',
    authorName: adminName,
    views: 0,
    likes: 0,
    status: 'published',
    reports: [],
    createdAt: today(),
    updatedAt: today(),
  }
  const db = getDb()
  saveDb({ ...db, posts: [...db.posts, post] })
  return post
}

function patchPosts(ids: string[], patch: Partial<Post>) {
  const db = getDb()
  saveDb({ ...db, posts: db.posts.map((p) => (ids.includes(p.id) ? { ...p, ...patch, updatedAt: today() } : p)) })
}

/** 관리자 글만 내용 수정 가능 (회원 글은 숨김/삭제만) */
export async function updateAdminPost(id: string, input: AdminPostInput): Promise<void> {
  await delay()
  const post = getDb().posts.find((p) => p.id === id)
  if (!post) throw new Error('게시글을 찾을 수 없습니다.')
  if (post.authorId !== 'admin') throw new Error('회원이 작성한 글은 수정할 수 없습니다.')
  patchPosts([id], input)
}

export async function setPostStatus(ids: string[], status: ContentStatus): Promise<void> {
  await delay()
  patchPosts(ids, { status })
}

export async function setPostPinned(id: string, pinned: boolean): Promise<void> {
  await delay()
  patchPosts([id], { pinned })
}

/** 신고 처리 완료: 신고 내역을 비웁니다 (숨김 여부는 별도로 결정) */
export async function clearPostReports(ids: string[]): Promise<void> {
  await delay()
  patchPosts(ids, { reports: [] })
}

/** 게시글 삭제 시 댓글도 함께 삭제 */
export async function deletePosts(ids: string[]): Promise<void> {
  await delay()
  const db = getDb()
  saveDb({
    ...db,
    posts: db.posts.filter((p) => !ids.includes(p.id)),
    comments: db.comments.filter((c) => !ids.includes(c.postId)),
  })
}

/* ───────── 댓글 ───────── */

export async function listComments(postId: string): Promise<Comment[]> {
  await delay()
  return getDb()
    .comments.filter((c) => c.postId === postId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

function patchComment(id: string, patch: Partial<Comment>) {
  const db = getDb()
  saveDb({ ...db, comments: db.comments.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
}

export async function setCommentStatus(id: string, status: ContentStatus): Promise<void> {
  await delay()
  patchComment(id, { status })
}

export async function clearCommentReports(id: string): Promise<void> {
  await delay()
  patchComment(id, { reports: [] })
}

export async function deleteComment(id: string): Promise<void> {
  await delay()
  const db = getDb()
  saveDb({ ...db, comments: db.comments.filter((c) => c.id !== id) })
}

/** 신고가 남아 있는 게시글·댓글 수 (메뉴 배지, 대시보드용) */
export async function countPendingReports(): Promise<{ posts: number; comments: number }> {
  await delay(100)
  const db = getDb()
  return {
    posts: db.posts.filter((p) => p.reports.length).length,
    comments: db.comments.filter((c) => c.reports.length).length,
  }
}
