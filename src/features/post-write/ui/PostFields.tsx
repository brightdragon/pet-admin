import { Box, FormControlLabel, MenuItem, Switch, TextField } from '@mui/material'
import { type AdminPostInput, BOARD_LABEL, type BoardType } from '@/entities/post'

interface Props {
  form: AdminPostInput
  onChange: <K extends keyof AdminPostInput>(key: K, value: AdminPostInput[K]) => void
  /** 내용 입력칸의 최소 줄 수. 팝업에서는 조금 낮게 씁니다. */
  contentRows?: number
}

/** 관리자 글 입력 필드 묶음. 글쓰기 팝업과 글 수정 페이지가 함께 씁니다. */
export function PostFields({ form, onChange: set, contentRows = 12 }: Props) {
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField select label="게시판" value={form.board} onChange={(e) => set('board', e.target.value as BoardType)} sx={{ minWidth: 180 }}>
          {(Object.keys(BOARD_LABEL) as BoardType[]).map((b) => (
            <MenuItem key={b} value={b}>
              {BOARD_LABEL[b]}
            </MenuItem>
          ))}
        </TextField>
        <FormControlLabel control={<Switch checked={form.pinned} onChange={(e) => set('pinned', e.target.checked)} />} label="목록 상단 고정" />
      </Box>
      <TextField label="제목" required value={form.title} onChange={(e) => set('title', e.target.value)} slotProps={{ htmlInput: { maxLength: 100 } }} />
      <TextField label="내용" required multiline minRows={contentRows} value={form.content} onChange={(e) => set('content', e.target.value)} />
    </Box>
  )
}
