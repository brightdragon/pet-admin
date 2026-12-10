import MapIcon from '@mui/icons-material/Map'
import SearchIcon from '@mui/icons-material/Search'
import { Box, Button, TextField, Typography } from '@mui/material'
import { kakaoMapPinUrl, kakaoMapSearchUrl, validateKoreaCoords } from '@/shared/lib'

interface Props {
  name: string
  address: string
  lat: number | null
  lng: number | null
  required?: boolean
  onChange: (v: { address?: string; lat?: number | null; lng?: number | null }) => void
}

const toNum = (s: string) => (s.trim() === '' ? null : Number(s))

/**
 * 주소 + 좌표 입력.
 * 지도 API 키 없이 쓸 수 있도록, 카카오맵 검색으로 좌표를 확인하고 입력한 좌표를 카카오맵에서 미리 볼 수 있게 합니다.
 */
export function LocationFields({ name, address, lat, lng, required, onChange }: Props) {
  const hasCoords = lat !== null || lng !== null
  const coordError = hasCoords || required ? validateKoreaCoords(lat, lng) : null
  const showError = hasCoords && !!coordError

  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gridColumn: '1 / -1' }}>
      <TextField
        label="주소"
        required={required}
        value={address}
        onChange={(e) => onChange({ address: e.target.value })}
        placeholder="도로명 주소"
        sx={{ gridColumn: '1 / -1' }}
      />
      <TextField
        label="위도"
        type="number"
        required={required}
        value={lat ?? ''}
        onChange={(e) => onChange({ lat: toNum(e.target.value) })}
        error={showError}
        placeholder="37.5665"
        slotProps={{ htmlInput: { step: 'any' } }}
      />
      <TextField
        label="경도"
        type="number"
        required={required}
        value={lng ?? ''}
        onChange={(e) => onChange({ lng: toNum(e.target.value) })}
        error={showError}
        placeholder="126.9780"
        slotProps={{ htmlInput: { step: 'any' } }}
      />
      <Box sx={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Button size="small" startIcon={<SearchIcon />} href={kakaoMapSearchUrl(address || name)} target="_blank" rel="noopener noreferrer" disabled={!address && !name}>
          카카오맵에서 주소 검색
        </Button>
        <Button
          size="small"
          startIcon={<MapIcon />}
          href={!coordError && lat !== null && lng !== null ? kakaoMapPinUrl(name || '위치', lat, lng) : '#'}
          target="_blank"
          rel="noopener noreferrer"
          disabled={!!coordError}
        >
          입력한 좌표 지도에서 확인
        </Button>
        <Typography variant="caption" color={showError ? 'error' : 'text.secondary'} sx={{ width: '100%' }}>
          {showError
            ? coordError
            : '카카오맵에서 장소를 검색한 뒤, 장소를 우클릭 → "여기 좌표" 등으로 위도·경도를 확인해 입력하세요.'}
        </Typography>
      </Box>
    </Box>
  )
}
