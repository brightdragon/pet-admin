import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import DragIndicatorIcon from '@mui/icons-material/DragIndicator'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material'
import { useState } from 'react'
import { type EventLink, PlatformIcon, useReorderEventLinks } from '@/entities/event-link'

interface Props {
  open: boolean
  /** 노출 순서대로 정렬된 전체 링크 */
  links: EventLink[]
  onClose: () => void
  onSaved?: () => void
}

export function EventLinkOrderDialog({ open, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      {open && <OrderEditor onClose={onClose} {...rest} />}
    </Dialog>
  )
}

function move<T>(arr: T[], from: number, to: number): T[] {
  const next = [...arr]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

function OrderEditor({ links, onClose, onSaved }: Omit<Props, 'open'>) {
  const initial = links.filter((l) => l.visible)
  const [items, setItems] = useState(initial)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const reorderEventLinks = useReorderEventLinks()
  const changed = items.some((l, i) => l.id !== initial[i]?.id)
  const offCount = links.length - initial.length

  const onSave = async () => {
    setSaving(true)
    setError('')
    try {
      await reorderEventLinks.mutateAsync(items.map((l) => l.id))
      onSaved?.()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <>
      <DialogTitle>노출 순서 편집</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          끌어서 옮기거나 화살표 버튼으로 순서를 바꾸세요. 위에 있을수록 먼저 노출됩니다.
          {offCount > 0 && ` 미노출(OFF) 링크 ${offCount}건은 노출되지 않으므로 목록에서 제외했습니다.`}
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {items.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
            노출(ON) 중인 링크가 없습니다.
          </Typography>
        ) : (
          <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1 }}>
            {items.map((link, i) => (
              <Box
                component="li"
                key={link.id}
                draggable
                onDragStart={(e) => {
                  setDragIndex(i)
                  e.dataTransfer.effectAllowed = 'move'
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  // 드래그 중인 항목을 마우스가 올라간 위치로 바로 옮겨, 놓을 자리를 미리 보여줍니다.
                  if (dragIndex === null || dragIndex === i) return
                  setItems((prev) => move(prev, dragIndex, i))
                  setDragIndex(i)
                }}
                onDrop={(e) => e.preventDefault()}
                onDragEnd={() => setDragIndex(null)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 1.5,
                  py: 1,
                  border: '1px solid',
                  borderColor: dragIndex === i ? 'primary.main' : 'divider',
                  borderRadius: 2,
                  bgcolor: dragIndex === i ? 'primary.light' : 'background.paper',
                  opacity: dragIndex === i ? 0.7 : 1,
                  cursor: 'grab',
                  userSelect: 'none',
                }}
              >
                <DragIndicatorIcon fontSize="small" sx={{ color: 'text.disabled' }} />
                <Typography sx={{ fontWeight: 700, width: 24, textAlign: 'center', color: 'primary.main' }}>{i + 1}</Typography>
                <PlatformIcon platform={link.platform} />
                <Typography variant="body2" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {link.title}
                </Typography>
                <Tooltip title="위로">
                  <span>
                    <IconButton size="small" disabled={i === 0} onClick={() => setItems((prev) => move(prev, i, i - 1))} aria-label={`${link.title} 위로`}>
                      <ArrowUpwardIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="아래로">
                  <span>
                    <IconButton
                      size="small"
                      disabled={i === items.length - 1}
                      onClick={() => setItems((prev) => move(prev, i, i + 1))}
                      aria-label={`${link.title} 아래로`}
                    >
                      <ArrowDownwardIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={() => setItems(initial)} disabled={!changed} sx={{ mr: 'auto' }}>
          되돌리기
        </Button>
        <Button onClick={onClose}>취소</Button>
        <Button variant="contained" onClick={onSave} disabled={!changed} loading={saving}>
          순서 저장
        </Button>
      </DialogActions>
    </>
  )
}
