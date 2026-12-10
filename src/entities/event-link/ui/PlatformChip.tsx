import InstagramIcon from '@mui/icons-material/Instagram'
import YouTubeIcon from '@mui/icons-material/YouTube'
import { Box, Chip } from '@mui/material'
import { type LinkPlatform, PLATFORM_LABEL } from '../model/types'

const COLOR: Record<LinkPlatform, string> = {
  naver_blog: '#03c75a',
  instagram: '#d62976',
  youtube: '#ff0000',
}

/** 네이버는 MUI 아이콘이 없어 'N' 글자 배지로 표시 */
function NaverMark() {
  return (
    <Box
      component="span"
      sx={{ width: 16, height: 16, borderRadius: '3px', bgcolor: COLOR.naver_blog, color: '#fff', fontSize: 11, fontWeight: 900, display: 'grid', placeItems: 'center' }}
    >
      N
    </Box>
  )
}

export function PlatformIcon({ platform }: { platform: LinkPlatform }) {
  if (platform === 'instagram') return <InstagramIcon sx={{ color: COLOR.instagram }} fontSize="small" />
  if (platform === 'youtube') return <YouTubeIcon sx={{ color: COLOR.youtube }} fontSize="small" />
  return <NaverMark />
}

export function PlatformChip({ platform }: { platform: LinkPlatform }) {
  return <Chip size="small" variant="outlined" icon={<PlatformIcon platform={platform} />} label={PLATFORM_LABEL[platform]} sx={{ pl: 0.5 }} />
}
