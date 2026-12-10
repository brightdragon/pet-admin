import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { listOwners, type Owner } from '@/entities/owner'
import { createPet, type PetInput } from '@/entities/pet'
import { EMPTY_PET } from '../model/emptyPet'
import { PetFields } from './PetFields'

interface Props {
  open: boolean
  onClose: () => void
  onSaved: (pet: PetInput) => void
}

/** 반려동물 등록 팝업 */
export function PetCreateDialog({ open, onClose, onSaved }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {/* 닫힐 때 폼을 언마운트해서, 다시 열면 빈 폼으로 시작합니다. */}
      {open && <PetCreateForm onClose={onClose} onSaved={onSaved} />}
    </Dialog>
  )
}

function PetCreateForm({ onClose, onSaved }: Omit<Props, 'open'>) {
  const [form, setForm] = useState<PetInput>(EMPTY_PET)
  const [owners, setOwners] = useState<Owner[] | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    listOwners().then((o) => alive && setOwners(o))
    return () => {
      alive = false
    }
  }, [])

  const set = <K extends keyof PetInput>(key: K, value: PetInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.ownerId) return setError('보호자를 선택하세요.')
    setSaving(true)
    setError('')
    try {
      await createPet(form)
      onSaved(form)
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogTitle>반려동물 등록</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {owners ? (
          <Box sx={{ pt: 1 }}>
            <PetFields form={form} owners={owners} onChange={set} />
          </Box>
        ) : (
          <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained" loading={saving} disabled={!owners}>
          등록
        </Button>
      </DialogActions>
    </Box>
  )
}
