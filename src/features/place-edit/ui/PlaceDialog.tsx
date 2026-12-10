import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Switch,
  TextField,
} from '@mui/material'
import { useState, type FormEvent } from 'react'
import {
  type Place,
  PLACE_KIND_LABEL,
  type PlaceInput,
  type PlaceKind,
  useCreatePlace,
  useUpdatePlace,
} from '@/entities/place'
import { validateKoreaCoords, validateOptionalUrl } from '@/shared/lib'
import { LocationFields } from '@/shared/ui'

const TAG_SUGGESTIONS: Record<PlaceKind, string[]> = {
  hospital: ['24시', '응급진료', '야간진료', '고양이친화', '특수동물', '주차가능', 'CT/MRI', '정형외과', '치과'],
  pharmacy: ['처방전 조제', '심장사상충약', '야간영업', '주차가능', '택배발송'],
}

interface Props {
  open: boolean
  kind: PlaceKind
  place?: Place | null
  onClose: () => void
  onSaved?: () => void
}

export function PlaceDialog({ open, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {open && <PlaceForm onClose={onClose} {...rest} />}
    </Dialog>
  )
}

type FormState = Omit<PlaceInput, 'lat' | 'lng'> & { lat: number | null; lng: number | null }

function PlaceForm({ kind, place, onClose, onSaved }: Omit<Props, 'open'>) {
  const [form, setForm] = useState<FormState>(() => {
    if (!place) {
      return { kind, name: '', phone: '', address: '', addressDetail: '', lat: null, lng: null, hours: '', closedDays: '', is24h: false, tags: [], homepage: '', visible: true }
    }
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = place
    void _id
    void _c
    void _u
    return rest
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const createPlace = useCreatePlace()
  const updatePlace = useUpdatePlace()
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }))
  const label = PLACE_KIND_LABEL[kind]

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const coordError = validateKoreaCoords(form.lat, form.lng)
    if (coordError) return setError(coordError)
    setSaving(true)
    setError('')
    try {
      const input = { ...form, lat: form.lat as number, lng: form.lng as number }
      if (place) await updatePlace.mutateAsync({ id: place.id, input })
      else await createPlace.mutateAsync(input)
      onSaved?.()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogTitle>{place ? `${label} 수정` : `${label} 등록`}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, pt: 1 }}>
          <TextField label={`${label} 이름`} required value={form.name} onChange={(e) => set('name', e.target.value)} />
          <TextField
            label="전화번호"
            required
            value={form.phone}
            onChange={(e) => set('phone', e.target.value)}
            placeholder="02-000-0000"
            slotProps={{ htmlInput: { pattern: '\\d{2,4}-\\d{3,4}-\\d{4}', title: '예: 02-555-1234' } }}
          />
          <LocationFields
            name={form.name}
            address={form.address}
            lat={form.lat}
            lng={form.lng}
            required
            onChange={(v) => setForm((f) => ({ ...f, ...v }))}
          />
          <TextField label="상세 주소" value={form.addressDetail} onChange={(e) => set('addressDetail', e.target.value)} placeholder="예: 2층" />
          <FormControlLabel
            control={<Switch checked={form.is24h} onChange={(e) => set('is24h', e.target.checked)} />}
            label="24시간 운영"
          />
          <TextField
            label="운영시간"
            value={form.is24h ? '24시간' : form.hours}
            disabled={form.is24h}
            onChange={(e) => set('hours', e.target.value)}
            placeholder="예: 평일 09:00~19:00 / 토 09:00~14:00"
          />
          <TextField label="휴무일" value={form.closedDays} onChange={(e) => set('closedDays', e.target.value)} placeholder="예: 일요일, 공휴일" />
          <Autocomplete
            multiple
            freeSolo
            options={TAG_SUGGESTIONS[kind]}
            value={form.tags}
            onChange={(_e, v) => set('tags', v as string[])}
            renderValue={(value, getItemProps) =>
              value.map((tag, index) => {
                const { key, ...itemProps } = getItemProps({ index })
                return <Chip key={key} size="small" label={tag} {...itemProps} />
              })
            }
            renderInput={(params) => <TextField {...params} label="특징 태그" helperText="목록에서 고르거나 입력 후 Enter" />}
            sx={{ gridColumn: '1 / -1' }}
          />
          <TextField
            label="홈페이지"
            value={form.homepage}
            onChange={(e) => set('homepage', e.target.value)}
            error={!!validateOptionalUrl(form.homepage)}
            helperText={validateOptionalUrl(form.homepage) ?? '선택'}
          />
          <FormControlLabel
            control={<Switch checked={form.visible} onChange={(e) => set('visible', e.target.checked)} />}
            label={form.visible ? '노출 (ON)' : '미노출 (OFF)'}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained" loading={saving}>
          {place ? '저장' : '등록'}
        </Button>
      </DialogActions>
    </Box>
  )
}
