import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { type AdminPostInput, createAdminPost, getPost, updateAdminPost } from '@/entities/post'
import { useAuth } from '@/entities/session'
import { EMPTY_ADMIN_POST } from '../model/emptyPost'
import { PostFields } from './PostFields'

interface Props {
  open: boolean
  /** 없으면 새 글, 있으면 해당 관리자 글 수정 */
  postId?: string
  onClose: () => void
  onSaved: (post: AdminPostInput, mode: 'create' | 'update') => void
}

/** 관리자 글쓰기·글 수정 팝업 */
export function PostDialog({ open, postId, onClose, onSaved }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {/* 닫힐 때 폼을 언마운트해서, 다시 열면 새로 불러옵니다. */}
      {open && <PostForm key={postId ?? 'new'} postId={postId} onClose={onClose} onSaved={onSaved} />}
    </Dialog>
  )
}

function PostForm({ postId, onClose, onSaved }: Omit<Props, 'open'>) {
  const isNew = !postId
  const { user } = useAuth()
  const [form, setForm] = useState<AdminPostInput>(EMPTY_ADMIN_POST)
  const [loading, setLoading] = useState(!isNew)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!postId) return
    let alive = true
    getPost(postId).then((p) => {
      if (!alive) return
      if (!p) setLoadError('게시글을 찾을 수 없습니다.')
      else if (p.authorId !== 'admin') setLoadError('회원이 작성한 글은 수정할 수 없습니다.')
      else setForm({ board: p.board, title: p.title, content: p.content, pinned: p.pinned })
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [postId])

  const set = <K extends keyof AdminPostInput>(key: K, value: AdminPostInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (postId) await updateAdminPost(postId, form)
      else await createAdminPost(form, user?.name ?? '관리자')
      onSaved(form, isNew ? 'create' : 'update')
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogTitle>
        {isNew ? '관리자 글쓰기' : '관리자 글 수정'}
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          공지사항 등 관리자 명의로 게시되는 글입니다.
        </Typography>
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {loading ? (
          <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : loadError ? (
          <Alert severity="error">{loadError}</Alert>
        ) : (
          <Box sx={{ pt: 1 }}>
            <PostFields form={form} onChange={set} contentRows={8} />
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>{loadError ? '닫기' : '취소'}</Button>
        {!loadError && (
          <Button type="submit" variant="contained" loading={saving} disabled={loading}>
            {isNew ? '등록' : '저장'}
          </Button>
        )}
      </DialogActions>
    </Box>
  )
}
