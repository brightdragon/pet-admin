import { koKR as coreKoKR } from '@mui/material/locale'
import { alpha, createTheme } from '@mui/material/styles'
import { koKR as dataGridKoKR } from '@mui/x-data-grid/locales'
import type {} from '@mui/x-data-grid/themeAugmentation'

// 대표 색상: 앱 홈 화면의 진한 파랑(#1f4fa8). 연한 파랑(#e3ecfd)은 선택·강조 배경으로 씁니다.
const PRIMARY = '#1f4fa8'
const PRIMARY_LIGHT = '#e3ecfd'
const INK = '#1e2a4a' // 제목·본문 (남색 계열)
const MUTED = '#8a94a6' // 보조 텍스트
const LINE = '#eef1f6' // 아주 옅은 구분선

/** 카드: 테두리 없이 부드러운 그림자로 떠 있는 느낌 */
const CARD_SHADOW = '0 6px 24px rgba(30, 42, 74, 0.06), 0 1px 3px rgba(30, 42, 74, 0.04)'

export const theme = createTheme(
  {
    palette: {
      primary: { main: PRIMARY, light: PRIMARY_LIGHT, contrastText: '#ffffff' },
      // 접종 칩 등 primary와 구분해야 하는 곳에 씁니다.
      secondary: { main: '#0e8f84' },
      background: { default: '#ffffff', paper: '#ffffff' },
      text: { primary: INK, secondary: MUTED },
      divider: LINE,
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: '"Pretendard Variable", "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif',
      h5: { fontWeight: 800, letterSpacing: '-0.02em' },
      h6: { fontWeight: 800, letterSpacing: '-0.01em' },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      // 기본 Paper(elevation 0)를 카드 스타일로. 메뉴·팝업처럼 elevation이 있는 Paper는 건드리지 않습니다.
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { elevation0: { borderRadius: 18, boxShadow: CARD_SHADOW } },
      },
      MuiAppBar: { styleOverrides: { root: { borderRadius: 0, boxShadow: 'none' } } },
      MuiDrawer: { styleOverrides: { paper: { borderRadius: 0, boxShadow: 'none', borderRight: `1px solid ${LINE}` } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 20 } } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 10, paddingInline: 16 } },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e3e8f0' },
          },
        },
      },
      // 사이드바 메뉴: 선택되면 연한 파랑 알약 + 파란 글씨
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            color: '#5b6478',
            '& .MuiListItemIcon-root': { color: '#9aa3b5' },
            '&:hover': { backgroundColor: alpha(PRIMARY_LIGHT, 0.6) },
            '&.Mui-selected, &.Mui-selected:hover': {
              backgroundColor: PRIMARY_LIGHT,
              color: PRIMARY,
              fontWeight: 700,
              '& .MuiListItemIcon-root': { color: PRIMARY },
              '& .MuiListItemText-primary': { fontWeight: 700 },
            },
          },
        },
      },
      MuiListSubheader: { styleOverrides: { root: { color: MUTED, fontSize: 12 } } },
      MuiLinearProgress: { styleOverrides: { root: { backgroundColor: PRIMARY_LIGHT } } },
      // 표: 바깥 테두리와 세로선 없이, 옅은 가로선과 연한 파랑 hover
      MuiDataGrid: {
        styleOverrides: {
          root: {
            border: 0,
            '--DataGrid-rowBorderColor': LINE,
            '--DataGrid-containerBackground': '#ffffff',
            '& .MuiDataGrid-columnHeaderTitle': { color: MUTED, fontWeight: 600 },
            '& .MuiDataGrid-columnSeparator': { display: 'none' },
            '& .MuiDataGrid-row:hover': { backgroundColor: alpha(PRIMARY_LIGHT, 0.6) },
            '& .MuiDataGrid-row.Mui-selected, & .MuiDataGrid-row.Mui-selected:hover': {
              backgroundColor: PRIMARY_LIGHT,
              color: PRIMARY,
            },
            '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus': { outline: 'none' },
          },
        },
      },
    },
  },
  dataGridKoKR,
  coreKoKR,
)
