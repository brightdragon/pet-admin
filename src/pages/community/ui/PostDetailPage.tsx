import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteIcon from '@mui/icons-material/Delete'
import DoneIcon from '@mui/icons-material/Done'
import EditIcon from '@mui/icons-material/Edit'
import PushPinIcon from '@mui/icons-material/PushPin'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import { useState } from 'react'
import { useMatch, useNavigate, useParams } from 'react-router'
import {
  BOARD_LABEL,
  type Comment,
  ContentStatusChip,
  ReportChip,
  summarizeReports,
  useClearCommentReports,
  useClearPostReports,
  useComments,
  useDeleteComment,
  useDeletePosts,
  usePost,
  useSetCommentStatus,
  useSetPostPinned,
  useSetPostStatus,
} from '@/entities/post'
import { PostDialog } from '@/features/post-write'
import { ConfirmDialog } from '@/shared/ui'

export function PostDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const postQuery = usePost(id)
  // undefined: 불러오는 중, null: 없는 글
  const post = postQuery.isPending ? undefined : (postQuery.data ?? null)
  const { data: comments = [] } = useComments(id)
  const setPostPinned = useSetPostPinned()
  const setPostStatus = useSetPostStatus()
  const clearPostReports = useClearPostReports()
  const setCommentStatus = useSetCommentStatus()
  const clearCommentReports = useClearCommentReports()
  const deleteComment = useDeleteComment()
  const deletePosts = useDeletePosts()
  const [confirm, setConfirm] = useState<{ kind: 'post' } | { kind: 'comment'; comment: Comment } | null>(null)
  const [toast, setToast] = useState('')
  // 주소가 /community/:id/edit이면 수정 팝업을 엽니다.
  const editOpen = !!useMatch('/community/:id/edit')

  /** 작업 실행 → 알림. 화면 데이터는 저장이 끝나면 자동으로 다시 불러옵니다. */
  const run = async (action: () => Promise<unknown>, msg: string) => {
    await action()
    setToast(msg)
  }

  if (post === undefined) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }
  if (post === null) {
    return (
      <Alert severity="error" action={<Button onClick={() => navigate('/community')}>목록</Button>}>
        게시글을 찾을 수 없습니다.
      </Alert>
    )
  }

  const hidden = post.status === 'hidden'
  const isAdminPost = post.authorId === 'admin'

  return (
    <>
      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
          목록
        </Button>
        <Box sx={{ flex: 1 }} />
        <Button
          startIcon={<PushPinIcon />}
          variant={post.pinned ? 'contained' : 'outlined'}
          onClick={() => run(() => setPostPinned.mutateAsync({ id: post.id, pinned: !post.pinned }), post.pinned ? '상단 고정을 해제했습니다.' : '상단에 고정했습니다.')}
        >
          {post.pinned ? '고정 해제' : '상단 고정'}
        </Button>
        <Button
          variant="outlined"
          startIcon={hidden ? <VisibilityIcon /> : <VisibilityOffIcon />}
          onClick={() => run(() => setPostStatus.mutateAsync({ ids: [post.id], status: hidden ? 'published' : 'hidden' }), hidden ? '게시 처리했습니다.' : '숨김 처리했습니다.')}
        >
          {hidden ? '다시 게시' : '숨김'}
        </Button>
        {isAdminPost && (
          <Button variant="outlined" startIcon={<EditIcon />} onClick={() => navigate(`/community/${post.id}/edit`, { replace: true })}>
            수정
          </Button>
        )}
        <Button color="error" variant="outlined" startIcon={<DeleteIcon />} onClick={() => setConfirm({ kind: 'post' })}>
          삭제
        </Button>
      </Box>

      {post.reports.length > 0 && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Stack direction="row" spacing={1}>
              <Button color="inherit" size="small" onClick={() => run(() => clearPostReports.mutateAsync([post.id]), '신고를 처리했습니다 (게시 유지).')}>
                문제없음
              </Button>
              <Button
                color="inherit"
                size="small"
                variant="outlined"
                onClick={() =>
                  run(async () => {
                    await setPostStatus.mutateAsync({ ids: [post.id], status: 'hidden' })
                    await clearPostReports.mutateAsync([post.id])
                  }, '숨김 처리하고 신고를 완료했습니다.')
                }
              >
                숨김 처리
              </Button>
            </Stack>
          }
        >
          신고 {post.reports.length}건 접수 — {summarizeReports(post.reports)}
        </Alert>
      )}

      <Paper sx={{ p: 3, mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1, flexWrap: 'wrap' }}>
          <Chip size="small" label={BOARD_LABEL[post.board]} />
          <ContentStatusChip status={post.status} />
          {post.pinned && <Chip size="small" color="primary" icon={<PushPinIcon />} label="상단 고정" />}
        </Box>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: hidden ? 'text.disabled' : undefined }}>
          {post.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {post.authorName}
          {isAdminPost ? ' (관리자)' : ''} · {post.createdAt} · 조회 {post.views} · 좋아요 {post.likes}
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Typography sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>{post.content}</Typography>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>댓글 {comments.length}</Typography>
        {comments.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            댓글이 없습니다.
          </Typography>
        ) : (
          comments.map((c, i) => {
            const cHidden = c.status === 'hidden'
            return (
              <Box key={c.id}>
                {i > 0 && <Divider />}
                <Box sx={{ display: 'flex', gap: 2, py: 1.5, alignItems: 'flex-start', bgcolor: c.reports.length ? 'rgba(211,47,47,0.04)' : undefined }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 0.5, flexWrap: 'wrap' }}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {c.authorName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {c.createdAt}
                      </Typography>
                      {cHidden && <ContentStatusChip status={c.status} />}
                      <ReportChip reports={c.reports} />
                    </Box>
                    <Typography variant="body2" sx={{ color: cHidden ? 'text.disabled' : undefined, whiteSpace: 'pre-wrap' }}>
                      {c.content}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexShrink: 0 }}>
                    {c.reports.length > 0 && (
                      <Tooltip title="신고 처리 완료 (문제없음)">
                        <IconButton size="small" onClick={() => run(() => clearCommentReports.mutateAsync(c.id), '댓글 신고를 처리했습니다.')}>
                          <DoneIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title={cHidden ? '다시 게시' : '숨김'}>
                      <IconButton
                        size="small"
                        onClick={() =>
                          run(async () => {
                            await setCommentStatus.mutateAsync({ id: c.id, status: cHidden ? 'published' : 'hidden' })
                            // 숨김 처리하면 신고도 처리된 것으로 봅니다.
                            if (!cHidden && c.reports.length) await clearCommentReports.mutateAsync(c.id)
                          }, cHidden ? '댓글을 다시 게시했습니다.' : '댓글을 숨김 처리했습니다.')
                        }
                      >
                        {cHidden ? <VisibilityIcon fontSize="small" /> : <VisibilityOffIcon fontSize="small" />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="삭제">
                      <IconButton size="small" onClick={() => setConfirm({ kind: 'comment', comment: c })}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              </Box>
            )
          })
        )}
      </Paper>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.kind === 'comment' ? '댓글 삭제' : '게시글 삭제'}
        message={confirm?.kind === 'comment' ? `'${confirm.comment.authorName}'님의 댓글을 삭제할까요?` : '이 게시글을 삭제할까요? 댓글도 함께 삭제되며 되돌릴 수 없습니다.'}
        onConfirm={async () => {
          const c = confirm
          setConfirm(null)
          if (c?.kind === 'comment') run(() => deleteComment.mutateAsync(c.comment.id), '댓글을 삭제했습니다.')
          else {
            await deletePosts.mutateAsync([post.id])
            navigate('/community')
          }
        }}
        onClose={() => setConfirm(null)}
      />
      {isAdminPost && (
        <PostDialog
          open={editOpen}
          postId={post.id}
          onClose={() => navigate(`/community/${post.id}`, { replace: true })}
          onSaved={() => setToast('글을 저장했습니다.')}
        />
      )}
      <Snackbar open={!!toast} autoHideDuration={2500} onClose={() => setToast('')}>
        <Alert severity="success" onClose={() => setToast('')}>
          {toast}
        </Alert>
      </Snackbar>
    </>
  )
}
