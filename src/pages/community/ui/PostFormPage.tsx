import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControlLabel,
  MenuItem,
  Paper,
  Switch,
  TextField,
} from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  type AdminPostInput,
  BOARD_LABEL,
  type BoardType,
  createAdminPost,
  getPost,
  updateAdminPost,
} from '@/entities/post'
import { useAuth } from '@/entities/session'
import { PageHeader } from '@/shared/ui'

/** 관리자 글쓰기 / 관리자 글 수정 */
export function PostFormPage() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const { user } = useAuth()
  const [form, setForm] = useState<AdminPostInput>({ board: 'notice', title: '', content: '', pinned: true })
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    getPost(id).then((p) => {
      if (!p) setError('게시글을 찾을 수 없습니다.')
      else if (p.authorId !== 'admin') setError('회원이 작성한 글은 수정할 수 없습니다.')
      else setForm({ board: p.board, title: p.title, content: p.content, pinned: p.pinned })
      setLoading(false)
    })
  }, [id])

  const set = <K extends keyof AdminPostInput>(key: K, value: AdminPostInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (isNew) {
        const post = await createAdminPost(form, user?.name ?? '관리자')
        navigate(`/community/${post.id}`, { replace: true })
      } else {
        await updateAdminPost(id, form)
        navigate(`/community/${id}`, { replace: true })
      }
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <>
      <PageHeader title={isNew ? '관리자 글쓰기' : '관리자 글 수정'} subtitle="공지사항 등 관리자 명의로 게시되는 글입니다." />
      <Paper component="form" onSubmit={onSubmit} sx={{ p: 3, maxWidth: 900 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box sx={{ display: 'grid', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField select label="게시판" value={form.board} onChange={(e) => set('board', e.target.value as BoardType)} sx={{ minWidth: 180 }}>
              {(Object.keys(BOARD_LABEL) as BoardType[]).map((b) => (
                <MenuItem key={b} value={b}>
                  {BOARD_LABEL[b]}
                </MenuItem>
              ))}
            </TextField>
            <FormControlLabel control={<Switch checked={form.pinned} onChange={(e) => set('pinned', e.target.checked)} />} label="목록 상단 고정" />
          </Box>
          <TextField label="제목" required value={form.title} onChange={(e) => set('title', e.target.value)} slotProps={{ htmlInput: { maxLength: 100 } }} />
          <TextField label="내용" required multiline minRows={12} value={form.content} onChange={(e) => set('content', e.target.value)} />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
          <Button onClick={() => navigate(-1)}>취소</Button>
          <Button type="submit" variant="contained" loading={saving} disabled={!isNew && !!error}>
            {isNew ? '등록' : '저장'}
          </Button>
        </Box>
      </Paper>
    </>
  )
}
