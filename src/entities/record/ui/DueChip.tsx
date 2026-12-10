import { Chip } from '@mui/material'
import { dueLabel, dueStatus } from '../lib/due'

/** 다음 접종일 표시: 지남(빨강) / 30일 이내(주황) / 여유(기본) */
export function DueChip({ date }: { date: string }) {
  const status = dueStatus(date)
  if (!status) return null
  const color = status === 'overdue' ? 'error' : status === 'soon' ? 'warning' : 'default'
  return <Chip size="small" variant={status === 'ok' ? 'outlined' : 'filled'} color={color} label={`${date} · ${dueLabel(date)}`} />
}
