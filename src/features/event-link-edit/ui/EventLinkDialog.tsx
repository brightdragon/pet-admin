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
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material'
import { useState, type FormEvent } from 'react'
import {
  type EventLink,
  type EventLinkInput,
  type LinkPlatform,
  PLATFORM_LABEL,
  PLATFORM_URL_EXAMPLE,
  PlatformIcon,
  useCreateEventLink,
  useUpdateEventLink,
  validatePlatformUrl,
} from '@/entities/event-link'

interface Props {
  open: boolean
  link?: EventLink | null
  onClose: () => void
  onSaved?: () => void
}

export function EventLinkDialog({ open, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      {open && <EventLinkForm onClose={onClose} {...rest} />}
    </Dialog>
  )
}

function EventLinkForm({ link, onClose, onSaved }: Omit<Props, 'open'>) {
  const [form, setForm] = useState<EventLinkInput>(() =>
    link
      ? { platform: link.platform, title: link.title, url: link.url, visible: link.visible }
      : { platform: 'naver_blog', title: '', url: '', visible: true },
  )
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const createEventLink = useCreateEventLink()
  const updateEventLink = useUpdateEventLink()
  const set = <K extends keyof EventLinkInput>(key: K, value: EventLinkInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const urlError = form.url ? validatePlatformUrl(form.platform, form.url) : null

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (urlError) return
    setSaving(true)
    setError('')
    try {
      if (link) await updateEventLink.mutateAsync({ id: link.id, input: form })
      else await createEventLink.mutateAsync(form)
      onSaved?.()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <DialogTitle>{link ? '링크 수정' : '이벤트 링크 추가'}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <ToggleButtonGroup
          exclusive
          size="small"
          value={form.platform}
          onChange={(_e, v: LinkPlatform | null) => v && set('platform', v)}
          sx={{ mt: 1, mb: 2, flexWrap: 'wrap' }}
        >
          {(Object.keys(PLATFORM_LABEL) as LinkPlatform[]).map((p) => (
            <ToggleButton key={p} value={p} sx={{ gap: 1, px: 2 }}>
              <PlatformIcon platform={p} />
              {PLATFORM_LABEL[p]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <TextField
            label="제목"
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="예: 겨울맞이 건강검진 이벤트"
            slotProps={{ htmlInput: { maxLength: 100 } }}
          />
          <TextField
            label="주소(URL)"
            required
            value={form.url}
            onChange={(e) => set('url', e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder={PLATFORM_URL_EXAMPLE[form.platform]}
            error={touched && !!urlError}
            helperText={touched && urlError ? urlError : `예: ${PLATFORM_URL_EXAMPLE[form.platform]}`}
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
          {link ? '저장' : '추가'}
        </Button>
      </DialogActions>
    </Box>
  )
}
