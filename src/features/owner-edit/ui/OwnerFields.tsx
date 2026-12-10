import { Box, MenuItem, TextField } from '@mui/material'
import { OWNER_STATUS_LABEL, type OwnerInput, type OwnerStatus } from '@/entities/owner'

interface Props {
  form: OwnerInput
  onChange: <K extends keyof OwnerInput>(key: K, value: OwnerInput[K]) => void
}

/** 회원 입력 필드 묶음. 등록 팝업과 상세(수정) 페이지가 함께 씁니다. */
export function OwnerFields({ form, onChange: set }: Props) {
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
      <TextField label="이름" required value={form.name} onChange={(e) => set('name', e.target.value)} />
      <TextField label="이메일" type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
      <TextField
        label="연락처"
        required
        placeholder="010-0000-0000"
        value={form.phone}
        onChange={(e) => set('phone', e.target.value)}
        slotProps={{ htmlInput: { pattern: '\\d{2,3}-\\d{3,4}-\\d{4}', title: '예: 010-1234-5678' } }}
      />
      <TextField select label="상태" value={form.status} onChange={(e) => set('status', e.target.value as OwnerStatus)}>
        {(Object.keys(OWNER_STATUS_LABEL) as OwnerStatus[]).map((s) => (
          <MenuItem key={s} value={s}>
            {OWNER_STATUS_LABEL[s]}
          </MenuItem>
        ))}
      </TextField>
      <TextField label="주소" value={form.address} onChange={(e) => set('address', e.target.value)} sx={{ gridColumn: { sm: '1 / -1' } }} />
    </Box>
  )
}
