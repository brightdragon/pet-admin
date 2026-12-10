import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { type AdminPostInput, createAdminPost } from '@/entities/post'
import { useAuth } from '@/entities/session'
import { EMPTY_ADMIN_POST } from '../model/emptyPost'
import { PostFields } from './PostFields'

interface Props {
  open: boolean
  onClose: () => void
  onSaved: (post: AdminPostInput) => void
}

/** 관리자 글쓰기 팝업 */
export function PostCreateDialog({ open, onClose, onSaved }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {/* 닫힐 때 폼을 언마운트해서, 다시 열면 빈 폼으로 시작합니다. */}
      {open && <PostCreateForm onClose={onClose} onSaved={onSaved} />}
    </Dialog>
  )
}

function PostCreateForm({ onClose, onSaved }: Omit<Props, 'open'>) {
  const { user } = useAuth()
  const [form, setForm] = useState<AdminPostInput>(EMPTY_ADMIN_POST)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = <K extends keyof AdminPostInput>(key: K, value: AdminPostInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await createAdminPost(form, user?.name ?? '관리자')
      onSaved(form)
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogTitle>
        관리자 글쓰기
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
        <Box sx={{ pt: 1 }}>
          <PostFields form={form} onChange={set} contentRows={8} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained" loading={saving}>
          등록
        </Button>
      </DialogActions>
    </Box>
  )
}
