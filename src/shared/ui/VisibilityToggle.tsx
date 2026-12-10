import { Box, Switch, Typography } from '@mui/material'

/** 목록 행 안에서 쓰는 노출 ON/OFF 스위치. 클릭이 행 클릭(수정 열기)으로 번지지 않게 막습니다. */
export function VisibilityToggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
      <Switch size="small" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <Typography variant="caption" sx={{ fontWeight: 700, color: checked ? 'success.main' : 'text.disabled' }}>
        {checked ? 'ON' : 'OFF'}
      </Typography>
    </Box>
  )
}
