import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Switch,
  TextField,
} from '@mui/material'
import { useState, type FormEvent } from 'react'
import { type Festival, type FestivalInput, useCreateFestival, useUpdateFestival } from '@/entities/festival'
import { validateOptionalUrl } from '@/shared/lib'
import { LocationFields } from '@/shared/ui'

interface Props {
  open: boolean
  festival?: Festival | null
  onClose: () => void
  onSaved?: () => void
}

export function FestivalDialog({ open, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {open && <FestivalForm onClose={onClose} {...rest} />}
    </Dialog>
  )
}

const EMPTY: FestivalInput = {
  title: '',
  organizer: '',
  startDate: '',
  endDate: '',
  venue: '',
  address: '',
  lat: null,
  lng: null,
  fee: '',
  description: '',
  linkUrl: '',
  imageUrl: '',
  visible: true,
}

function FestivalForm({ festival, onClose, onSaved }: Omit<Props, 'open'>) {
  const [form, setForm] = useState<FestivalInput>(() => {
    if (!festival) return EMPTY
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = festival
    void _id
    void _c
    void _u
    return rest
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const createFestival = useCreateFestival()
  const updateFestival = useUpdateFestival()
  const set = <K extends keyof FestivalInput>(key: K, value: FestivalInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const dateError = form.startDate && form.endDate && form.endDate < form.startDate ? '종료일은 시작일 이후여야 합니다.' : ''
  const imageOk = !!form.imageUrl && !validateOptionalUrl(form.imageUrl)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (dateError) return
    setSaving(true)
    setError('')
    try {
      if (festival) await updateFestival.mutateAsync({ id: festival.id, input: form })
      else await createFestival.mutateAsync(form)
      onSaved?.()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogTitle>{festival ? '축제 수정' : '축제 등록'}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, pt: 1 }}>
          <TextField label="축제명" required value={form.title} onChange={(e) => set('title', e.target.value)} sx={{ gridColumn: '1 / -1' }} />
          <TextField label="주최/주관" value={form.organizer} onChange={(e) => set('organizer', e.target.value)} />
          <TextField label="입장료" value={form.fee} onChange={(e) => set('fee', e.target.value)} placeholder="예: 무료, 사전예약 5,000원" />
          <TextField
            label="시작일"
            type="date"
            required
            value={form.startDate}
            onChange={(e) => set('startDate', e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="종료일"
            type="date"
            required
            value={form.endDate}
            onChange={(e) => set('endDate', e.target.value)}
            error={!!dateError}
            helperText={dateError}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: form.startDate || undefined } }}
          />
          <TextField label="장소명" required value={form.venue} onChange={(e) => set('venue', e.target.value)} placeholder="예: 올림픽공원 평화의광장" sx={{ gridColumn: '1 / -1' }} />
          <LocationFields
            name={form.venue || form.title}
            address={form.address}
            lat={form.lat}
            lng={form.lng}
            onChange={(v) => setForm((f) => ({ ...f, ...v }))}
          />
          <TextField
            label="소개"
            multiline
            minRows={3}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            sx={{ gridColumn: '1 / -1' }}
          />
          <TextField
            label="안내 페이지 주소"
            value={form.linkUrl}
            onChange={(e) => set('linkUrl', e.target.value)}
            error={!!validateOptionalUrl(form.linkUrl)}
            helperText={validateOptionalUrl(form.linkUrl) ?? '공식 홈페이지나 예약 페이지 (선택)'}
          />
          <TextField
            label="포스터 이미지 주소"
            value={form.imageUrl}
            onChange={(e) => set('imageUrl', e.target.value)}
            error={!!validateOptionalUrl(form.imageUrl)}
            helperText={validateOptionalUrl(form.imageUrl) ?? '이미지 URL (선택)'}
          />
          {imageOk && (
            <Box
              component="img"
              src={form.imageUrl}
              alt="포스터 미리보기"
              sx={{ gridColumn: '1 / -1', maxHeight: 220, objectFit: 'contain', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
            />
          )}
          <FormControlLabel
            control={<Switch checked={form.visible} onChange={(e) => set('visible', e.target.checked)} />}
            label={form.visible ? '노출 (ON)' : '미노출 (OFF)'}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained" loading={saving}>
          {festival ? '저장' : '등록'}
        </Button>
      </DialogActions>
    </Box>
  )
}
