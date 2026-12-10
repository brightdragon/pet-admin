import type { BoardType, ContentStatus } from '@/shared/api'

export type { BoardType, Comment, ContentStatus, Post } from '@/shared/api'

export const BOARD_LABEL: Record<BoardType, string> = { notice: '공지사항', free: '자유게시판', qna: '질문/답변', review: '병원·약국 후기' }
export const CONTENT_STATUS_LABEL: Record<ContentStatus, string> = { published: '게시', hidden: '숨김' }
