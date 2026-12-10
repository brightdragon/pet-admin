import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material'
import { useState, type FormEvent } from 'react'
import {
  type HealthRecord,
  RECORD_TYPE_LABEL,
  type RecordInput,
  type RecordType,
  useCreateRecord,
  useUpdateRecord,
} from '@/entities/record'
import { type Pet, SPECIES_LABEL } from '@/entities/pet'

interface Props {
  open: boolean
  /** 수정할 기록. 없으면 새 기록 등록 */
  record?: HealthRecord | null
  pets: Pet[]
  /** 반려동물 상세 화면처럼 대상이 정해진 경우 */
  fixedPetId?: string
  onClose: () => void
  onSaved?: () => void
}

export function RecordDialog({ open, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      {/* Dialog가 닫히면 내부가 언마운트되므로, 열 때마다 폼이 props 기준으로 새로 초기화됩니다. */}
      {open && <RecordForm onClose={onClose} {...rest} />}
    </Dialog>
  )
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function RecordForm({ record, pets, fixedPetId, onClose, onSaved }: Omit<Props, 'open'>) {
  const [form, setForm] = useState<RecordInput>(() => {
    if (record) {
      const { id: _id, createdAt: _c, ...rest } = record
      void _id
      void _c
      return rest
    }
    return {
          petId: fixedPetId ?? '',
          type: 'treatment',
          date: today(),
          title: '',
          hospital: '',
          vet: '',
          cost: 0,
          nextDueDate: '',
          notes: '',
        }
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const createRecord = useCreateRecord()
  const updateRecord = useUpdateRecord()
  const set = <K extends keyof RecordInput>(key: K, value: RecordInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const isVaccination = form.type === 'vaccination'

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.petId) return setError('반려동물을 선택하세요.')
    if (isVaccination && form.nextDueDate && form.nextDueDate <= form.date) {
      return setError('다음 접종일은 접종일 이후여야 합니다.')
    }
    setSaving(true)
    setError('')
    try {
      if (record) await updateRecord.mutateAsync({ id: record.id, input: form })
      else await createRecord.mutateAsync(form)
      onSaved?.()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogTitle>{record ? '기록 수정' : '진료·접종 기록 추가'}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <ToggleButtonGroup
          exclusive
          color="primary"
          size="small"
          value={form.type}
          onChange={(_e, v: RecordType | null) => v && set('type', v)}
          sx={{ mb: 2, mt: 1 }}
        >
          {(Object.keys(RECORD_TYPE_LABEL) as RecordType[]).map((t) => (
            <ToggleButton key={t} value={t} sx={{ px: 3 }}>
              {RECORD_TYPE_LABEL[t]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          <Autocomplete
            options={pets}
            disabled={!!fixedPetId}
            getOptionLabel={(p) => `${p.name} (${SPECIES_LABEL[p.species]} · ${p.breed})`}
            value={pets.find((p) => p.id === form.petId) ?? null}
            onChange={(_e, p) => set('petId', p?.id ?? '')}
            renderInput={(params) => <TextField {...params} label="반려동물" required />}
            sx={{ gridColumn: { sm: '1 / -1' } }}
          />
          <TextField
            label={isVaccination ? '백신명' : '진단/진료 내용'}
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder={isVaccination ? '예: 종합백신(DHPPL)' : '예: 피부 알러지'}
            sx={{ gridColumn: { sm: '1 / -1' } }}
          />
          <TextField
            label={isVaccination ? '접종일' : '진료일'}
            type="date"
            required
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          {isVaccination ? (
            <TextField
              label="다음 접종 예정일"
              type="date"
              value={form.nextDueDate}
              onChange={(e) => set('nextDueDate', e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          ) : (
            <Box sx={{ display: { xs: 'none', sm: 'block' } }} />
          )}
          <TextField label="병원" value={form.hospital} onChange={(e) => set('hospital', e.target.value)} />
          <TextField label="담당 수의사" value={form.vet} onChange={(e) => set('vet', e.target.value)} />
          <TextField
            label="비용"
            type="number"
            value={form.cost}
            onChange={(e) => set('cost', Math.max(0, Number(e.target.value)))}
            slotProps={{
              htmlInput: { min: 0, step: 1000 },
              input: { endAdornment: <InputAdornment position="end">원</InputAdornment> },
            }}
          />
          <TextField
            label="메모"
            multiline
            minRows={2}
            value={form.notes}
            onChange={(e) => set('notes', e.target.value)}
            sx={{ gridColumn: { sm: '1 / -1' } }}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained" loading={saving}>
          {record ? '저장' : '추가'}
        </Button>
      </DialogActions>
    </Box>
  )
}
