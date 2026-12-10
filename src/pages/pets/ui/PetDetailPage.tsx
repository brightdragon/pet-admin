import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteIcon from '@mui/icons-material/Delete'
import { Alert, Box, Button, CircularProgress, Paper } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { listOwners, type Owner } from '@/entities/owner'
import { deletePets, getPet, type PetInput, updatePet } from '@/entities/pet'
import { EMPTY_PET, PetFields } from '@/features/pet-edit'
import { ConfirmDialog, PageHeader } from '@/shared/ui'
import { PetRecordsSection } from '@/widgets/pet-records'

/** 반려동물 상세(수정) 페이지. 등록은 목록의 팝업(PetCreateDialog)에서 합니다. */
export function PetDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState<PetInput>(EMPTY_PET)
  const [owners, setOwners] = useState<Owner[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all([listOwners(), getPet(id)]).then(([o, pet]) => {
      if (!alive) return
      setOwners(o)
      if (pet) {
        const { id: _id, createdAt: _c, ...rest } = pet
        void _id
        void _c
        setForm(rest)
      } else {
        setNotFound(true)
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
      await updatePet(id, form)
      navigate('/pets')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async () => {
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

  const backButton = (
    <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/pets')}>
      목록
    </Button>
  )

  if (notFound) {
    return (
      <>
        <PageHeader title="반려동물 정보" actions={backButton} />
        <Alert severity="error">반려동물을 찾을 수 없습니다.</Alert>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title={`${form.name || '반려동물'} 정보`}
        actions={
          <>
            {backButton}
            <Button color="error" startIcon={<DeleteIcon />} onClick={() => setConfirmOpen(true)}>
              삭제
            </Button>
          </>
        }
      />
      <Paper component="form" onSubmit={onSubmit} sx={{ p: 3, maxWidth: 820 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <PetFields form={form} owners={owners} onChange={set} />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
          <Button onClick={() => navigate('/pets')}>취소</Button>
          <Button type="submit" variant="contained" loading={saving}>
            저장
          </Button>
        </Box>
      </Paper>
      <PetRecordsSection petId={id} />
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
