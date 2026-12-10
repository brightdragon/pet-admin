import type { AdminPostInput } from '@/entities/post'

/** 관리자 글쓰기 폼의 초기값: 공지사항, 상단 고정 */
export const EMPTY_ADMIN_POST: AdminPostInput = { board: 'notice', title: '', content: '', pinned: true }
