import { koKR as coreKoKR } from '@mui/material/locale'
import { createTheme } from '@mui/material/styles'
import { koKR as dataGridKoKR } from '@mui/x-data-grid/locales'

export const theme = createTheme(
  {
  palette: {
    // 대표 색상: 앱 홈 화면의 진한 파랑(#1f4fa8). 연한 파랑(#e3ecfd)은 primary.light로 둡니다.
    primary: { main: '#1f4fa8', light: '#e3ecfd', contrastText: '#ffffff' },
    // 접종 칩 등 primary와 구분해야 하는 곳에 씁니다.
    secondary: { main: '#0e8f84' },
    background: { default: '#ffffff' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif',
  },
  components: {
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: '1px solid #e6e8ec' } } },
    MuiAppBar: { styleOverrides: { root: { border: 'none' } } },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
},
  dataGridKoKR,
  coreKoKR,
)
