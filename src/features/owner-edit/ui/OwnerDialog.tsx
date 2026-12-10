import DeleteIcon from '@mui/icons-material/Delete'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material'
import { useEffect, useId, useState, type FormEvent } from 'react'
import { createOwner, deleteOwners, getOwner, type OwnerInput, updateOwner } from '@/entities/owner'
import { listPets, type Pet, SPECIES_LABEL } from '@/entities/pet'
import { ConfirmDialog } from '@/shared/ui'
import { EMPTY_OWNER } from '../model/emptyOwner'
import { OwnerFields } from './OwnerFields'

interface Props {
  open: boolean
  /** 없으면 등록, 있으면 해당 회원 수정 */
  ownerId?: string
  onClose: () => void
  onSaved: (owner: OwnerInput, mode: 'create' | 'update') => void
  onDeleted?: (owner: OwnerInput) => void
  /** 수정 모드의 '등록된 반려동물' 목록에서 반려동물을 눌렀을 때 */
  onPetClick?: (petId: string) => void
}

/** 회원 등록·수정 팝업 */
export function OwnerDialog({ open, ownerId, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={ownerId ? 'lg' : 'md'}>
      {/* 닫힐 때 폼을 언마운트해서, 다시 열면 새로 불러옵니다. */}
      {open && <OwnerForm key={ownerId ?? 'new'} ownerId={ownerId} onClose={onClose} {...rest} />}
    </Dialog>
  )
}

function OwnerForm({ ownerId, onClose, onSaved, onDeleted, onPetClick }: Omit<Props, 'open'>) {
  const isNew = !ownerId
  const formId = useId()
  const [form, setForm] = useState<OwnerInput>(EMPTY_OWNER)
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(!isNew)
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    if (!ownerId) return
    let alive = true
    Promise.all([getOwner(ownerId), listPets()]).then(([owner, allPets]) => {
      if (!alive) return
      if (owner) {
        const { id: _id, createdAt: _c, ...rest } = owner
        void _id
        void _c
        setForm(rest)
        setPets(allPets.filter((p) => p.ownerId === ownerId))
      } else {
        setNotFound(true)
      }
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [ownerId])

  const set = <K extends keyof OwnerInput>(key: K, value: OwnerInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (ownerId) await updateOwner(ownerId, form)
      else await createOwner(form)
      onSaved(form, isNew ? 'create' : 'update')
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  const onDelete = async () => {
    if (!ownerId) return
    setConfirmOpen(false)
    try {
      await deleteOwners([ownerId])
      onDeleted?.(form)
      onClose()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const fields = (
    <Box component="form" id={formId} onSubmit={onSubmit} sx={{ pt: 1 }}>
      <OwnerFields form={form} onChange={set} />
    </Box>
  )

  return (
    <>
      <DialogTitle>{isNew ? '회원 등록' : `${form.name || '회원'} 정보`}</DialogTitle>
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
          <Alert severity="error">회원을 찾을 수 없습니다.</Alert>
        ) : isNew ? (
          fields
        ) : (
          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, alignItems: 'start' }}>
            {fields}
            <Box sx={{ pt: 1 }}>
              <Typography sx={{ fontWeight: 700, mb: 1 }}>등록된 반려동물 ({pets.length})</Typography>
              {pets.length ? (
                <List dense disablePadding>
                  {pets.map((p) => (
                    <ListItemButton key={p.id} onClick={() => onPetClick?.(p.id)} disabled={!onPetClick}>
                      <ListItemText primary={p.name} secondary={`${SPECIES_LABEL[p.species]} · ${p.breed}`} />
                    </ListItemButton>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  등록된 반려동물이 없습니다.
                </Typography>
              )}
            </Box>
          </Box>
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
        title="회원 삭제"
        message={`'${form.name}' 회원을 삭제할까요?`}
        onConfirm={onDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  )
}
