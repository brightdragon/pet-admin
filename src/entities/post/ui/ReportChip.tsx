import ReportIcon from '@mui/icons-material/Report'
import { Chip, Tooltip } from '@mui/material'
import { summarizeReports } from '../lib/reports'

export function ReportChip({ reports }: { reports: string[] }) {
  if (!reports.length) return null
  return (
    <Tooltip title={summarizeReports(reports)}>
      <Chip size="small" color="error" icon={<ReportIcon />} label={`신고 ${reports.length}`} />
    </Tooltip>
  )
}
