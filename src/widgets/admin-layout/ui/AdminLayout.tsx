import CampaignIcon from '@mui/icons-material/Campaign'
import CelebrationIcon from '@mui/icons-material/Celebration'
import ForumIcon from '@mui/icons-material/Forum'
import LocalHospitalIcon from '@mui/icons-material/LocalHospital'
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy'
import DashboardIcon from '@mui/icons-material/Dashboard'
import LogoutIcon from '@mui/icons-material/Logout'
import MedicalServicesIcon from '@mui/icons-material/MedicalServices'
import MenuIcon from '@mui/icons-material/Menu'
import PeopleIcon from '@mui/icons-material/People'
import PetsIcon from '@mui/icons-material/Pets'
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Drawer,
  IconButton,
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useEffect, useState, type ReactNode } from 'react'
import { countPendingReports } from '@/entities/post'
import { NavLink, Outlet, useLocation, useNavigation } from 'react-router'
import { useAuth } from '@/entities/session'

const DRAWER_WIDTH = 240

interface NavItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
}

const NAV: { section?: string; items: NavItem[] }[] = [
  { items: [{ to: '/', label: '대시보드', icon: <DashboardIcon />, end: true }] },
  {
    section: '회원·반려동물 관리',
    items: [
      { to: '/pets', label: '반려동물', icon: <PetsIcon /> },
      { to: '/owners', label: '회원/보호자', icon: <PeopleIcon /> },
      { to: '/records', label: '진료·접종 기록', icon: <MedicalServicesIcon /> },
    ],
  },
  {
    section: '컨텐츠 관리',
    items: [
      { to: '/events', label: '이벤트', icon: <CampaignIcon /> },
      { to: '/festivals', label: '축제', icon: <CelebrationIcon /> },
    ],
  },
  {
    section: '위치 정보 관리',
    items: [
      { to: '/hospitals', label: '병원', icon: <LocalHospitalIcon /> },
      { to: '/pharmacies', label: '약국', icon: <LocalPharmacyIcon /> },
    ],
  },
  { section: '커뮤니티 관리', items: [{ to: '/community', label: '커뮤니티', icon: <ForumIcon /> }] },
]

export function AdminLayout() {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [pendingReports, setPendingReports] = useState(0)
  // 다음 페이지 코드를 내려받는 중이면 상단에 진행 바를 보여줍니다.
  const navigating = useNavigation().state !== 'idle'

  // 화면을 이동할 때마다 미처리 신고 건수를 갱신해 커뮤니티 메뉴에 배지로 보여줍니다.
  useEffect(() => {
    let alive = true
    countPendingReports().then(({ posts, comments }) => alive && setPendingReports(posts + comments))
    return () => {
      alive = false
    }
  }, [pathname])

  const drawer = (
    <Box>
      <Toolbar sx={{ gap: 1.5, minHeight: { xs: 72 } }}>
        <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: 'primary.main', color: '#fff', display: 'grid', placeItems: 'center' }}>
          <PetsIcon fontSize="small" />
        </Box>
        <Typography variant="h6">Pet Admin</Typography>
      </Toolbar>
      <List sx={{ px: 1.5 }}>
        {NAV.map((group) => [
          group.section && (
            <ListSubheader key={group.section} disableSticky sx={{ lineHeight: '32px', mt: 1, bgcolor: 'transparent', fontWeight: 700 }}>
              {group.section}
            </ListSubheader>
          ),
          ...group.items.map((item) => {
            const selected = item.end ? pathname === item.to : pathname.startsWith(item.to)
            return (
              <ListItemButton
                key={item.to}
                component={NavLink}
                to={item.to}
                selected={selected}
                onClick={() => setMobileOpen(false)}
                sx={{ mb: 0.5, py: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
                {item.to === '/community' && pendingReports > 0 && (
                  <Badge color="error" badgeContent={pendingReports} sx={{ mr: 1.5 }} title={`미처리 신고 ${pendingReports}건`} />
                )}
              </ListItemButton>
            )
          }),
        ])}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100%' }}>
      <AppBar
        position="fixed"
        color="inherit"
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: 'background.default',
        }}
      >
        {navigating && <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3 }} />}
        <Toolbar sx={{ minHeight: { xs: 72 } }}>
          {!isDesktop && (
            <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Box sx={{ flex: 1 }} />
          <Typography sx={{ fontWeight: 700, mr: 1.5, display: { xs: 'none', sm: 'block' } }}>안녕하세요, {user?.name}님</Typography>
          <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.light', color: 'primary.main', fontWeight: 700, mr: 0.5 }}>
            {user?.name.slice(0, 1)}
          </Avatar>
          <Tooltip title="로그아웃">
            <IconButton onClick={logout}>
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isDesktop ? 'permanent' : 'temporary'}
          open={isDesktop || mobileOpen}
          onClose={() => setMobileOpen(false)}
          slotProps={{ paper: { sx: { width: DRAWER_WIDTH, boxSizing: 'border-box' } } }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 2, md: 4 } }}>
        <Toolbar sx={{ minHeight: { xs: 72 } }} />
        <Outlet />
      </Box>
    </Box>
  )
}
