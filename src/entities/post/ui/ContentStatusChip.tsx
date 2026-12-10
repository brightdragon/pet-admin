import { Chip } from '@mui/material'
import { CONTENT_STATUS_LABEL, type ContentStatus } from '../model/types'

export function ContentStatusChip({ status }: { status: ContentStatus }) {
  return <Chip size="small" variant="outlined" color={status === 'published' ? 'success' : 'default'} label={CONTENT_STATUS_LABEL[status]} />
}
