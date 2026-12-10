import DeleteIcon from '@mui/icons-material/Delete'
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { listOwners, type Owner } from '@/entities/owner'
import { createPet, deletePets, getPet, type PetInput, updatePet } from '@/entities/pet'
import { ConfirmDialog } from '@/shared/ui'
import { EMPTY_PET } from '../model/emptyPet'
import { PetFields } from './PetFields'

interface Props {
  open: boolean
  /** 없으면 등록, 있으면 해당 반려동물 수정 */
  petId?: string
  onClose: () => void
  onSaved: (pet: PetInput, mode: 'create' | 'update') => void
  onDeleted?: (pet: PetInput) => void
  /** 수정 모드에서 폼 아래에 붙일 내용 (예: 진료·접종 기록). 페이지에서 넣어줍니다. */
  children?: ReactNode
}

/** 반려동물 등록·수정 팝업 */
export function PetDialog({ open, petId, onClose, children, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={petId ? 'lg' : 'md'} scroll="body">
      {/* 닫힐 때 폼을 언마운트해서, 다시 열면 새로 불러옵니다. */}
      {open && (
        <PetForm key={petId ?? 'new'} petId={petId} onClose={onClose} {...rest}>
          {children}
        </PetForm>
      )}
    </Dialog>
  )
}

function PetForm({ petId, onClose, onSaved, onDeleted, children }: Omit<Props, 'open'>) {
  const isNew = !petId
  const formId = useId()
  const [form, setForm] = useState<PetInput>(EMPTY_PET)
  const [owners, setOwners] = useState<Owner[] | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all([listOwners(), petId ? getPet(petId) : Promise.resolve(undefined)]).then(([o, pet]) => {
      if (!alive) return
      if (pet) {
        const { id: _id, createdAt: _c, ...rest } = pet
        void _id
        void _c
        setForm(rest)
      } else if (petId) {
        setNotFound(true)
      }
      setOwners(o)
    })
    return () => {
      alive = false
    }
  }, [petId])

  const set = <K extends keyof PetInput>(key: K, value: PetInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.ownerId) return setError('보호자를 선택하세요.')
    setSaving(true)
    setError('')
    try {
      if (petId) await updatePet(petId, form)
      else await createPet(form)
      onSaved(form, isNew ? 'create' : 'update')
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!petId) return
    setConfirmOpen(false)
    await deletePets([petId])
    onDeleted?.(form)
    onClose()
  }

  const loading = !owners

  // 폼은 입력 필드만 감쌉니다. 아래 children(기록 목록)에도 자체 팝업·폼이 있어서,
  // 같은 <form> 안에 두면 그쪽 제출 이벤트가 React 트리를 따라 이 폼까지 올라옵니다.
  return (
    <>
      <DialogTitle>{isNew ? '반려동물 등록' : `${form.name || '반려동물'} 정보`}</DialogTitle>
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
        ) : notFound ? (
          <Alert severity="error">반려동물을 찾을 수 없습니다.</Alert>
        ) : (
          <>
            <Box component="form" id={formId} onSubmit={onSubmit} sx={{ pt: 1 }}>
              <PetFields form={form} owners={owners} onChange={set} />
            </Box>
            {!isNew && children}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        {!isNew && !notFound && (
          <Button color="error" startIcon={<DeleteIcon />} onClick={() => setConfirmOpen(true)} sx={{ mr: 'auto' }}>
            삭제
          </Button>
        )}
        <Button onClick={onClose}>{notFound ? '닫기' : '취소'}</Button>
        {!notFound && (
          <Button type="submit" form={formId} variant="contained" loading={saving} disabled={loading}>
            {isNew ? '등록' : '저장'}
          </Button>
        )}
      </DialogActions>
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
