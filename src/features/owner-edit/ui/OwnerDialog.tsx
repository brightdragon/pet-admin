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
import { useId, useState, type FormEvent } from 'react'
import { type OwnerInput, useCreateOwner, useDeleteOwners, useOwner, useUpdateOwner } from '@/entities/owner'
import { SPECIES_LABEL, usePets } from '@/entities/pet'
import { ConfirmDialog } from '@/shared/ui'
import { EMPTY_OWNER } from '../model/emptyOwner'
import { OwnerFields } from './OwnerFields'

interface Props {
  open: boolean
  /** 없으면 등록, 있으면 해당 회원 수정 */
  ownerId?: string
  onClose: () => void
  onSaved?: (owner: OwnerInput, mode: 'create' | 'update') => void
  onDeleted?: (owner: OwnerInput) => void
  /** 수정 모드의 '등록된 반려동물' 목록에서 반려동물을 눌렀을 때 */
  onPetClick?: (petId: string) => void
}

/** 회원 등록·수정 팝업 */
export function OwnerDialog({ open, ownerId, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={ownerId ? 'lg' : 'md'}>
      {/* 닫힐 때 언마운트해서, 다시 열면 새 폼으로 시작합니다. */}
      {open && <OwnerDialogBody key={ownerId ?? 'new'} ownerId={ownerId} onClose={onClose} {...rest} />}
    </Dialog>
  )
}

/** 데이터를 불러온 뒤에 폼을 그립니다. 폼은 불러온 값을 초기값으로 한 번만 받습니다. */
function OwnerDialogBody({ ownerId, onClose, ...rest }: Omit<Props, 'open'>) {
  const owner = useOwner(ownerId)

  if (ownerId && owner.isPending) {
    return (
      <>
        <DialogTitle>회원 정보</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        </DialogContent>
      </>
    )
  }

  if (ownerId && !owner.data) {
    return (
      <>
        <DialogTitle>회원 정보</DialogTitle>
        <DialogContent>
          <Alert severity="error">{owner.isError ? '정보를 불러오지 못했습니다.' : '회원을 찾을 수 없습니다.'}</Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>닫기</Button>
        </DialogActions>
      </>
    )
  }

  let initial = EMPTY_OWNER
  if (owner.data) {
    const { id: _id, createdAt: _c, ...input } = owner.data
    void _id
    void _c
    initial = input
  }
  return <OwnerForm ownerId={ownerId} initial={initial} onClose={onClose} {...rest} />
}

function OwnerForm({ ownerId, initial, onClose, onSaved, onDeleted, onPetClick }: Omit<Props, 'open'> & { initial: OwnerInput }) {
  const isNew = !ownerId
  const formId = useId()
  const [form, setForm] = useState<OwnerInput>(initial)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const { data: allPets } = usePets()
  const pets = allPets?.filter((p) => p.ownerId === ownerId) ?? []
  const createOwner = useCreateOwner()
  const updateOwner = useUpdateOwner()
  const deleteOwners = useDeleteOwners()

  const set = <K extends keyof OwnerInput>(key: K, value: OwnerInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      if (ownerId) await updateOwner.mutateAsync({ id: ownerId, input: form })
      else await createOwner.mutateAsync(form)
      onSaved?.(form, isNew ? 'create' : 'update')
      onClose()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const onDelete = async () => {
    if (!ownerId) return
    setConfirmOpen(false)
    try {
      await deleteOwners.mutateAsync([ownerId])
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
        {isNew ? (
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
                  {allPets ? '등록된 반려동물이 없습니다.' : '불러오는 중…'}
                </Typography>
              )}
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        {!isNew && (
          <Button color="error" startIcon={<DeleteIcon />} onClick={() => setConfirmOpen(true)} sx={{ mr: 'auto' }}>
            삭제
          </Button>
        )}
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" form={formId} variant="contained" loading={createOwner.isPending || updateOwner.isPending}>
          {isNew ? '등록' : '저장'}
        </Button>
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
