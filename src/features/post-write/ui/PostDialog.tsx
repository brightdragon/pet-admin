import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { type AdminPostInput, useCreateAdminPost, usePost, useUpdateAdminPost } from '@/entities/post'
import { useAuth } from '@/entities/session'
import { EMPTY_ADMIN_POST } from '../model/emptyPost'
import { PostFields } from './PostFields'

interface Props {
  open: boolean
  /** 없으면 새 글, 있으면 해당 관리자 글 수정 */
  postId?: string
  onClose: () => void
  onSaved?: (post: AdminPostInput, mode: 'create' | 'update') => void
}

/** 관리자 글쓰기·글 수정 팝업 */
export function PostDialog({ open, postId, onClose, onSaved }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {/* 닫힐 때 언마운트해서, 다시 열면 새 폼으로 시작합니다. */}
      {open && <PostDialogBody key={postId ?? 'new'} postId={postId} onClose={onClose} onSaved={onSaved} />}
    </Dialog>
  )
}

function DialogHeading({ isNew }: { isNew: boolean }) {
  return (
    <DialogTitle>
      {isNew ? '관리자 글쓰기' : '관리자 글 수정'}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        공지사항 등 관리자 명의로 게시되는 글입니다.
      </Typography>
    </DialogTitle>
  )
}

/** 데이터를 불러온 뒤에 폼을 그립니다. 폼은 불러온 값을 초기값으로 한 번만 받습니다. */
function PostDialogBody({ postId, onClose, onSaved }: Omit<Props, 'open'>) {
  const post = usePost(postId)

  if (postId && post.isPending) {
    return (
      <>
        <DialogHeading isNew={false} />
        <DialogContent>
          <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        </DialogContent>
      </>
    )
  }

  const loadError = !postId
    ? ''
    : post.isError
      ? '정보를 불러오지 못했습니다.'
      : !post.data
        ? '게시글을 찾을 수 없습니다.'
        : post.data.authorId !== 'admin'
          ? '회원이 작성한 글은 수정할 수 없습니다.'
          : ''
  if (loadError) {
    return (
      <>
        <DialogHeading isNew={false} />
        <DialogContent>
          <Alert severity="error">{loadError}</Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>닫기</Button>
        </DialogActions>
      </>
    )
  }

  const p = post.data
  const initial = p ? { board: p.board, title: p.title, content: p.content, pinned: p.pinned } : EMPTY_ADMIN_POST
  return <PostForm postId={postId} initial={initial} onClose={onClose} onSaved={onSaved} />
}

function PostForm({ postId, initial, onClose, onSaved }: Omit<Props, 'open'> & { initial: AdminPostInput }) {
  const isNew = !postId
  const { user } = useAuth()
  const [form, setForm] = useState<AdminPostInput>(initial)
  const [error, setError] = useState('')
  const createPost = useCreateAdminPost()
  const updatePost = useUpdateAdminPost()

  const set = <K extends keyof AdminPostInput>(key: K, value: AdminPostInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      if (postId) await updatePost.mutateAsync({ id: postId, input: form })
      else await createPost.mutateAsync({ input: form, adminName: user?.name ?? '관리자' })
      onSaved?.(form, isNew ? 'create' : 'update')
      onClose()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogHeading isNew={isNew} />
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box sx={{ pt: 1 }}>
          <PostFields form={form} onChange={set} contentRows={8} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained" loading={createPost.isPending || updatePost.isPending}>
          {isNew ? '등록' : '저장'}
        </Button>
      </DialogActions>
    </Box>
  )
}
