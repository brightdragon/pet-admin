import { Alert, Box, Button, CircularProgress, Paper } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { type AdminPostInput, getPost, updateAdminPost } from '@/entities/post'
import { EMPTY_ADMIN_POST, PostFields } from '@/features/post-write'
import { PageHeader } from '@/shared/ui'

/** 관리자 글 수정 페이지. 새 글은 목록의 팝업(PostCreateDialog)에서 씁니다. */
export function PostEditPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState<AdminPostInput>(EMPTY_ADMIN_POST)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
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
      await updateAdminPost(id, form)
      navigate(`/community/${id}`, { replace: true })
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
      <PageHeader title="관리자 글 수정" subtitle="공지사항 등 관리자 명의로 게시되는 글입니다." />
      <Paper component="form" onSubmit={onSubmit} sx={{ p: 3, maxWidth: 900 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <PostFields form={form} onChange={set} />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
          <Button onClick={() => navigate(-1)}>취소</Button>
          <Button type="submit" variant="contained" loading={saving} disabled={!!error}>
            저장
          </Button>
        </Box>
      </Paper>
    </>
  )
}
