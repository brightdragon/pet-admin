import DeleteIcon from '@mui/icons-material/Delete'
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { type Owner, useOwners } from '@/entities/owner'
import { type PetInput, useCreatePet, useDeletePets, usePet, useUpdatePet } from '@/entities/pet'
import { ConfirmDialog } from '@/shared/ui'
import { EMPTY_PET } from '../model/emptyPet'
import { PetFields } from './PetFields'

interface Props {
  open: boolean
  /** 없으면 등록, 있으면 해당 반려동물 수정 */
  petId?: string
  onClose: () => void
  onSaved?: (pet: PetInput, mode: 'create' | 'update') => void
  onDeleted?: (pet: PetInput) => void
  /** 수정 모드에서 폼 아래에 붙일 내용 (예: 진료·접종 기록). 페이지에서 넣어줍니다. */
  children?: ReactNode
}

/** 반려동물 등록·수정 팝업 */
export function PetDialog({ open, petId, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={petId ? 'lg' : 'md'} scroll="body">
      {/* 닫힐 때 언마운트해서, 다시 열면 새 폼으로 시작합니다. */}
      {open && <PetDialogBody key={petId ?? 'new'} petId={petId} onClose={onClose} {...rest} />}
    </Dialog>
  )
}

/** 데이터를 불러온 뒤에 폼을 그립니다. 폼은 불러온 값을 초기값으로 한 번만 받습니다. */
function PetDialogBody({ petId, onClose, ...rest }: Omit<Props, 'open'>) {
  const owners = useOwners()
  const pet = usePet(petId)

  if (owners.isPending || (petId && pet.isPending)) {
    return (
      <>
        <DialogTitle>{petId ? '반려동물 정보' : '반려동물 등록'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        </DialogContent>
      </>
    )
  }

  if (owners.isError || pet.isError || (petId && !pet.data)) {
    return (
      <>
        <DialogTitle>반려동물 정보</DialogTitle>
        <DialogContent>
          <Alert severity="error">{petId && !pet.data && !pet.isError ? '반려동물을 찾을 수 없습니다.' : '정보를 불러오지 못했습니다.'}</Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>닫기</Button>
        </DialogActions>
      </>
    )
  }

  let initial = EMPTY_PET
  if (pet.data) {
    const { id: _id, createdAt: _c, ...input } = pet.data
    void _id
    void _c
    initial = input
  }
  return <PetForm petId={petId} initial={initial} owners={owners.data ?? []} onClose={onClose} {...rest} />
}

interface FormProps extends Omit<Props, 'open'> {
  initial: PetInput
  owners: Owner[]
}

function PetForm({ petId, initial, owners, onClose, onSaved, onDeleted, children }: FormProps) {
  const isNew = !petId
  const formId = useId()
  const [form, setForm] = useState<PetInput>(initial)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const createPet = useCreatePet()
  const updatePet = useUpdatePet()
  const deletePets = useDeletePets()

  const set = <K extends keyof PetInput>(key: K, value: PetInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.ownerId) return setError('보호자를 선택하세요.')
    setError('')
    try {
      if (petId) await updatePet.mutateAsync({ id: petId, input: form })
      else await createPet.mutateAsync(form)
      onSaved?.(form, isNew ? 'create' : 'update')
      onClose()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const onDelete = async () => {
    if (!petId) return
    setConfirmOpen(false)
    try {
      await deletePets.mutateAsync([petId])
      onDeleted?.(form)
      onClose()
    } catch (err) {
      setError((err as Error).message)
    }
  }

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
        <Box component="form" id={formId} onSubmit={onSubmit} sx={{ pt: 1 }}>
          <PetFields form={form} owners={owners} onChange={set} />
        </Box>
        {!isNew && children}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        {!isNew && (
          <Button color="error" startIcon={<DeleteIcon />} onClick={() => setConfirmOpen(true)} sx={{ mr: 'auto' }}>
            삭제
          </Button>
        )}
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" form={formId} variant="contained" loading={createPet.isPending || updatePet.isPending}>
          {isNew ? '등록' : '저장'}
        </Button>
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
