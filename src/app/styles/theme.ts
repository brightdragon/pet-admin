import { koKR as coreKoKR } from '@mui/material/locale'
import { createTheme } from '@mui/material/styles'
import { koKR as dataGridKoKR } from '@mui/x-data-grid/locales'

export const theme = createTheme(
  {
  palette: {
    primary: { main: '#e07a3f' },
    secondary: { main: '#3f8fe0' },
    background: { default: '#f6f7f9' },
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
