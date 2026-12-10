import { Box, Button, Typography } from '@mui/material'
import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <Box sx={{ textAlign: 'center', py: 10 }}>
      <Typography variant="h3" sx={{ fontWeight: 800 }}>
        404
      </Typography>
      <Typography color="text.secondary" sx={{ my: 2 }}>
        페이지를 찾을 수 없습니다.
      </Typography>
      <Button component={Link} to="/" variant="contained">
        대시보드로
      </Button>
    </Box>
  )
}
