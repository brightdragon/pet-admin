import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteIcon from '@mui/icons-material/Delete'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  List,
  ListItemButton,
  ListItemText,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  createOwner,
  deleteOwners,
  getOwner,
  OWNER_STATUS_LABEL,
  type OwnerInput,
  type OwnerStatus,
  updateOwner,
} from '@/entities/owner'
import { listPets, type Pet, SPECIES_LABEL } from '@/entities/pet'
import { ConfirmDialog, PageHeader } from '@/shared/ui'

const EMPTY: OwnerInput = { name: '', email: '', phone: '', address: '', status: 'active' }

export function OwnerFormPage() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const [form, setForm] = useState<OwnerInput>(EMPTY)
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    let alive = true
    Promise.all([getOwner(id), listPets()]).then(([owner, allPets]) => {
      if (!alive) return
      if (!owner) setError('회원을 찾을 수 없습니다.')
      else {
        const { id: _id, createdAt: _c, ...rest } = owner
        void _id
        void _c
        setForm(rest)
        setPets(allPets.filter((p) => p.ownerId === id))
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
      if (isNew) await createOwner(form)
      else await updateOwner(id, form)
      navigate('/owners')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    setConfirmOpen(false)
    if (!id) return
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

  return (
    <>
      <PageHeader
        title={isNew ? '회원 등록' : `${form.name || '회원'} 정보`}
        actions={
          <>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/owners')}>
              목록
            </Button>
            {!isNew && (
              <Button color="error" startIcon={<DeleteIcon />} onClick={() => setConfirmOpen(true)}>
                삭제
              </Button>
            )}
          </>
        }
      />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: isNew ? 'minmax(0, 820px)' : '2fr 1fr' }, alignItems: 'start' }}>
        <Paper component="form" onSubmit={onSubmit} sx={{ p: 3 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField label="이름" required value={form.name} onChange={(e) => set('name', e.target.value)} />
            <TextField label="이메일" type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
            <TextField
              label="연락처"
              required
              placeholder="010-0000-0000"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              slotProps={{ htmlInput: { pattern: '\\d{2,3}-\\d{3,4}-\\d{4}', title: '예: 010-1234-5678' } }}
            />
            <TextField select label="상태" value={form.status} onChange={(e) => set('status', e.target.value as OwnerStatus)}>
              {(Object.keys(OWNER_STATUS_LABEL) as OwnerStatus[]).map((s) => (
                <MenuItem key={s} value={s}>
                  {OWNER_STATUS_LABEL[s]}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="주소" value={form.address} onChange={(e) => set('address', e.target.value)} sx={{ gridColumn: { sm: '1 / -1' } }} />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
            <Button onClick={() => navigate('/owners')}>취소</Button>
            <Button type="submit" variant="contained" loading={saving}>
              {isNew ? '등록' : '저장'}
            </Button>
          </Box>
        </Paper>

        {!isNew && (
          <Paper sx={{ p: 3 }}>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>
              등록된 반려동물 ({pets.length})
            </Typography>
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
        )}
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
