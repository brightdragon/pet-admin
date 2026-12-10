import { useMutation, useQuery } from '@tanstack/react-query'
import type { ContentStatus } from '../model/types'
import {
  type AdminPostInput,
  clearCommentReports,
  clearPostReports,
  countPendingReports,
  createAdminPost,
  deleteComment,
  deletePosts,
  getPost,
  listComments,
  listPosts,
  setCommentStatus,
  setPostPinned,
  setPostStatus,
  updateAdminPost,
} from './postApi'

export const postKeys = {
  all: ['posts'] as const,
  list: () => [...postKeys.all, 'list'] as const,
  detail: (id: string) => [...postKeys.all, 'detail', id] as const,
  comments: (postId: string) => [...postKeys.all, 'comments', postId] as const,
  pendingReports: () => [...postKeys.all, 'pendingReports'] as const,
}

export const usePosts = () => useQuery({ queryKey: postKeys.list(), queryFn: listPosts })

/** 없는 id면 data가 null입니다. */
export const usePost = (id: string | undefined) =>
  useQuery({ queryKey: postKeys.detail(id ?? ''), queryFn: async () => (await getPost(id!)) ?? null, enabled: !!id })

export const useComments = (postId: string) => useQuery({ queryKey: postKeys.comments(postId), queryFn: () => listComments(postId) })

/** 처리하지 않은 신고 건수 (게시글 + 댓글) */
export const usePendingReportCount = () =>
  useQuery({ queryKey: postKeys.pendingReports(), queryFn: countPendingReports, select: (r) => r.posts + r.comments })

export const useCreateAdminPost = () =>
  useMutation({ mutationFn: ({ input, adminName }: { input: AdminPostInput; adminName: string }) => createAdminPost(input, adminName) })
export const useUpdateAdminPost = () =>
  useMutation({ mutationFn: ({ id, input }: { id: string; input: AdminPostInput }) => updateAdminPost(id, input) })
export const useSetPostStatus = () =>
  useMutation({ mutationFn: ({ ids, status }: { ids: string[]; status: ContentStatus }) => setPostStatus(ids, status) })
export const useSetPostPinned = () => useMutation({ mutationFn: ({ id, pinned }: { id: string; pinned: boolean }) => setPostPinned(id, pinned) })
export const useClearPostReports = () => useMutation({ mutationFn: clearPostReports })
export const useDeletePosts = () => useMutation({ mutationFn: deletePosts })
export const useSetCommentStatus = () =>
  useMutation({ mutationFn: ({ id, status }: { id: string; status: ContentStatus }) => setCommentStatus(id, status) })
export const useClearCommentReports = () => useMutation({ mutationFn: clearCommentReports })
export const useDeleteComment = () => useMutation({ mutationFn: deleteComment })
