import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { createOwner, type OwnerInput } from '@/entities/owner'
import { EMPTY_OWNER } from '../model/emptyOwner'
import { OwnerFields } from './OwnerFields'

interface Props {
  open: boolean
  onClose: () => void
  onSaved: (owner: OwnerInput) => void
}

/** 회원 등록 팝업 */
export function OwnerCreateDialog({ open, onClose, onSaved }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {/* 닫힐 때 폼을 언마운트해서, 다시 열면 빈 폼으로 시작합니다. */}
      {open && <OwnerCreateForm onClose={onClose} onSaved={onSaved} />}
    </Dialog>
  )
}

function OwnerCreateForm({ onClose, onSaved }: Omit<Props, 'open'>) {
  const [form, setForm] = useState<OwnerInput>(EMPTY_OWNER)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = <K extends keyof OwnerInput>(key: K, value: OwnerInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await createOwner(form)
      onSaved(form)
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogTitle>회원 등록</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box sx={{ pt: 1 }}>
          <OwnerFields form={form} onChange={set} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained" loading={saving}>
          등록
        </Button>
      </DialogActions>
    </Box>
  )
}
