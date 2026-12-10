import MedicalServicesIcon from '@mui/icons-material/MedicalServices'
import VaccinesIcon from '@mui/icons-material/Vaccines'
import { Chip } from '@mui/material'
import { RECORD_TYPE_LABEL, type RecordType } from '../model/types'

export function RecordTypeChip({ type }: { type: RecordType }) {
  return (
    <Chip
      size="small"
      variant="outlined"
      color={type === 'vaccination' ? 'secondary' : 'primary'}
      icon={type === 'vaccination' ? <VaccinesIcon /> : <MedicalServicesIcon />}
      label={RECORD_TYPE_LABEL[type]}
    />
  )
}
