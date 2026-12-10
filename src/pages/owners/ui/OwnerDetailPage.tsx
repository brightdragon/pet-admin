import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteIcon from '@mui/icons-material/Delete'
import { Alert, Box, Button, CircularProgress, List, ListItemButton, ListItemText, Paper, Typography } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { deleteOwners, getOwner, type OwnerInput, updateOwner } from '@/entities/owner'
import { listPets, type Pet, SPECIES_LABEL } from '@/entities/pet'
import { EMPTY_OWNER, OwnerFields } from '@/features/owner-edit'
import { ConfirmDialog, PageHeader } from '@/shared/ui'

/** 회원 상세(수정) 페이지. 등록은 목록의 팝업(OwnerCreateDialog)에서 합니다. */
export function OwnerDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState<OwnerInput>(EMPTY_OWNER)
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all([getOwner(id), listPets()]).then(([owner, allPets]) => {
      if (!alive) return
      if (owner) {
        const { id: _id, createdAt: _c, ...rest } = owner
        void _id
        void _c
        setForm(rest)
        setPets(allPets.filter((p) => p.ownerId === id))
      } else {
        setNotFound(true)
      }
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [id])

  const set = <K extends keyof OwnerInput>(key: K, value: OwnerInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await updateOwner(id, form)
      navigate('/owners')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    setConfirmOpen(false)
    try {
      await deleteOwners([id])
      navigate('/owners')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  const backButton = (
    <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/owners')}>
      목록
    </Button>
  )

  if (notFound) {
    return (
      <>
        <PageHeader title="회원 정보" actions={backButton} />
        <Alert severity="error">회원을 찾을 수 없습니다.</Alert>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title={`${form.name || '회원'} 정보`}
        actions={
          <>
            {backButton}
            <Button color="error" startIcon={<DeleteIcon />} onClick={() => setConfirmOpen(true)}>
              삭제
            </Button>
          </>
        }
      />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, alignItems: 'start' }}>
        <Paper component="form" onSubmit={onSubmit} sx={{ p: 3 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <OwnerFields form={form} onChange={set} />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
            <Button onClick={() => navigate('/owners')}>취소</Button>
            <Button type="submit" variant="contained" loading={saving}>
              저장
            </Button>
          </Box>
        </Paper>

        <Paper sx={{ p: 3 }}>
          <Typography sx={{ fontWeight: 700, mb: 1 }}>등록된 반려동물 ({pets.length})</Typography>
          {pets.length ? (
            <List dense disablePadding>
              {pets.map((p) => (
                <ListItemButton key={p.id} onClick={() => navigate(`/pets/${p.id}`)} sx={{ borderRadius: 1 }}>
                  <ListItemText primary={p.name} secondary={`${SPECIES_LABEL[p.species]} · ${p.breed}`} />
                </ListItemButton>
              ))}
            </List>
          ) : (
            <Typography variant="body2" color="text.secondary">
              등록된 반려동물이 없습니다.
            </Typography>
          )}
        </Paper>
      </Box>
      <ConfirmDialog
        open={confirmOpen}
        title="회원 삭제"
        message={`'${form.name}' 회원을 삭제할까요?`}
        onConfirm={onDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  )
}
