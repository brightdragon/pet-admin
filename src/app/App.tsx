import { CssBaseline, ThemeProvider } from '@mui/material'
import { AuthProvider } from './providers/AuthProvider'
import { AppRouter } from './router/AppRouter'
import { theme } from './styles/theme'

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ThemeProvider>
  )
}
