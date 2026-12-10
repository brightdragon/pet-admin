import { Autocomplete, Box, FormControlLabel, InputAdornment, MenuItem, Switch, TextField } from '@mui/material'
import type { Owner } from '@/entities/owner'
import { type Gender, GENDER_LABEL, type PetInput, type Species, SPECIES_LABEL } from '@/entities/pet'

interface Props {
  form: PetInput
  owners: Owner[]
  onChange: <K extends keyof PetInput>(key: K, value: PetInput[K]) => void
}

/** 반려동물 입력 필드 묶음. 등록 팝업과 상세(수정) 페이지가 함께 씁니다. */
export function PetFields({ form, owners, onChange: set }: Props) {
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
      <TextField label="이름" required value={form.name} onChange={(e) => set('name', e.target.value)} />
      <Autocomplete
        options={owners}
        getOptionLabel={(o) => `${o.name} (${o.phone})`}
        value={owners.find((o) => o.id === form.ownerId) ?? null}
        onChange={(_e, o) => set('ownerId', o?.id ?? '')}
        renderInput={(params) => <TextField {...params} label="보호자" required />}
      />
      <TextField select label="종" value={form.species} onChange={(e) => set('species', e.target.value as Species)}>
        {(Object.keys(SPECIES_LABEL) as Species[]).map((s) => (
          <MenuItem key={s} value={s}>
            {SPECIES_LABEL[s]}
          </MenuItem>
        ))}
      </TextField>
      <TextField label="품종" required value={form.breed} onChange={(e) => set('breed', e.target.value)} />
      <TextField select label="성별" value={form.gender} onChange={(e) => set('gender', e.target.value as Gender)}>
        {(Object.keys(GENDER_LABEL) as Gender[]).map((g) => (
          <MenuItem key={g} value={g}>
            {GENDER_LABEL[g]}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        label="생년월일"
        type="date"
        required
        value={form.birthDate}
        onChange={(e) => set('birthDate', e.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        label="체중"
        type="number"
        required
        value={form.weight}
        onChange={(e) => set('weight', Number(e.target.value))}
        slotProps={{
          htmlInput: { min: 0, step: 0.1 },
          input: { endAdornment: <InputAdornment position="end">kg</InputAdornment> },
        }}
      />
      <FormControlLabel
        control={<Switch checked={form.neutered} onChange={(e) => set('neutered', e.target.checked)} />}
        label="중성화 완료"
      />
      <TextField
        label="메모"
        multiline
        minRows={3}
        value={form.memo}
        onChange={(e) => set('memo', e.target.value)}
        sx={{ gridColumn: { sm: '1 / -1' } }}
      />
    </Box>
  )
}
