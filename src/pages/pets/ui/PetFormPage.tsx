import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteIcon from '@mui/icons-material/Delete'
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  FormControlLabel,
  InputAdornment,
  MenuItem,
  Paper,
  Switch,
  TextField,
} from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { listOwners, type Owner } from '@/entities/owner'
import {
  createPet,
  deletePets,
  type Gender,
  GENDER_LABEL,
  getPet,
  type PetInput,
  type Species,
  SPECIES_LABEL,
  updatePet,
} from '@/entities/pet'
import { ConfirmDialog, PageHeader } from '@/shared/ui'
import { PetRecordsSection } from '@/widgets/pet-records'

const EMPTY: PetInput = {
  name: '',
  species: 'dog',
  breed: '',
  gender: 'male',
  birthDate: '',
  weight: 0,
  neutered: false,
  ownerId: '',
  memo: '',
}

export function PetFormPage() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const [form, setForm] = useState<PetInput>(EMPTY)
  const [owners, setOwners] = useState<Owner[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all([listOwners(), id ? getPet(id) : Promise.resolve(undefined)]).then(([o, pet]) => {
      if (!alive) return
      setOwners(o)
      if (id && !pet) setError('반려동물을 찾을 수 없습니다.')
      if (pet) {
        const { id: _id, createdAt: _c, ...rest } = pet
        void _id
        void _c
        setForm(rest)
      }
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [id])

  const set = <K extends keyof PetInput>(key: K, value: PetInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.ownerId) {
      setError('보호자를 선택하세요.')
      return
    }
    setSaving(true)
    setError('')
    try {
      if (isNew) await createPet(form)
      else await updatePet(id, form)
      navigate('/pets')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!id) return
    await deletePets([id])
    navigate('/pets')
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
        title={isNew ? '반려동물 등록' : `${form.name || '반려동물'} 정보`}
        actions={
          <>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/pets')}>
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
      <Paper component="form" onSubmit={onSubmit} sx={{ p: 3, maxWidth: 820 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          <TextField label="이름" required value={form.name} onChange={(e) => set('name', e.target.value)} />
          <Autocomplete
            options={owners}
            getOptionLabel={(o) => `${o.name} (${o.phone})`}
            value={owners.find((o) => o.id === form.ownerId) ?? null}
            onChange={(_e, o) => set('ownerId', o?.id ?? '')}
            renderInput={(params) => <TextField {...params} label="보호자" required />}
          />
          <TextField select label="종" value={form.species} onChange={(e) => set('species', e.target.value as Species)}>
            {(Object.keys(SPECIES_LABEL) as Species[]).map((s) => (
              <MenuItem key={s} value={s}>
                {SPECIES_LABEL[s]}
              </MenuItem>
            ))}
          </TextField>
          <TextField label="품종" required value={form.breed} onChange={(e) => set('breed', e.target.value)} />
          <TextField select label="성별" value={form.gender} onChange={(e) => set('gender', e.target.value as Gender)}>
            {(Object.keys(GENDER_LABEL) as Gender[]).map((g) => (
              <MenuItem key={g} value={g}>
                {GENDER_LABEL[g]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="생년월일"
            type="date"
            required
            value={form.birthDate}
            onChange={(e) => set('birthDate', e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="체중"
            type="number"
            required
            value={form.weight}
            onChange={(e) => set('weight', Number(e.target.value))}
            slotProps={{
              htmlInput: { min: 0, step: 0.1 },
              input: { endAdornment: <InputAdornment position="end">kg</InputAdornment> },
            }}
          />
          <FormControlLabel
            control={<Switch checked={form.neutered} onChange={(e) => set('neutered', e.target.checked)} />}
            label="중성화 완료"
          />
          <TextField
            label="메모"
            multiline
            minRows={3}
            value={form.memo}
            onChange={(e) => set('memo', e.target.value)}
            sx={{ gridColumn: { sm: '1 / -1' } }}
          />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
          <Button onClick={() => navigate('/pets')}>취소</Button>
          <Button type="submit" variant="contained" loading={saving}>
            {isNew ? '등록' : '저장'}
          </Button>
        </Box>
      </Paper>
      {!isNew && <PetRecordsSection petId={id} />}
      <ConfirmDialog
        open={confirmOpen}
        title="반려동물 삭제"
        message={`'${form.name}'을(를) 삭제할까요? 진료·접종 기록도 함께 삭제되며 되돌릴 수 없습니다.`}
        onConfirm={onDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  )
}
