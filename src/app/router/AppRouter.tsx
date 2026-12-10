import { Box, CircularProgress } from '@mui/material'
import { createBrowserRouter, RouterProvider, type RouteObject } from 'react-router'
import { LoginPage } from '@/pages/login'
import { NotFoundPage } from '@/pages/not-found'
import { AdminLayout } from '@/widgets/admin-layout'
import { RequireAuth } from './RequireAuth'

/*
 * 코드 분할: 각 페이지는 처음 방문할 때 lazy로 내려받습니다.
 * 로그인·404·레이아웃처럼 첫 화면에 바로 필요한 것만 기본 번들에 둡니다.
 * 페이지 코드를 받는 동안에는 이전 화면이 유지되고, 상단에 진행 바가 표시됩니다(AdminLayout).
 */

/** 앱을 처음 열 때 첫 페이지 코드를 받는 동안 보여줄 화면 */
const initialLoading = (
  <Box sx={{ minHeight: '100%', display: 'grid', placeItems: 'center' }}>
    <CircularProgress />
  </Box>
)

const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    hydrateFallbackElement: initialLoading,
    children: [
      { index: true, lazy: () => import('@/pages/dashboard').then((m) => ({ Component: m.DashboardPage })) },
      // /pets/new는 목록 위에 등록 팝업을 띄웁니다. 같은 라우트 안이라 팝업을 열고 닫아도 목록이 다시 그려지지 않습니다.
      {
        path: 'pets',
        lazy: () => import('@/pages/pets').then((m) => ({ Component: m.PetListPage })),
        children: [{ path: 'new', element: null }],
      },
      { path: 'pets/:id', lazy: () => import('@/pages/pets').then((m) => ({ Component: m.PetDetailPage })) },
      // /owners/new도 반려동물처럼 목록 위에 등록 팝업을 띄웁니다.
      {
        path: 'owners',
        lazy: () => import('@/pages/owners').then((m) => ({ Component: m.OwnerListPage })),
        children: [{ path: 'new', element: null }],
      },
      { path: 'owners/:id', lazy: () => import('@/pages/owners').then((m) => ({ Component: m.OwnerDetailPage })) },
      { path: 'records', lazy: () => import('@/pages/records').then((m) => ({ Component: m.RecordListPage })) },
      { path: 'events', lazy: () => import('@/pages/event-links').then((m) => ({ Component: m.EventLinkListPage })) },
      { path: 'festivals', lazy: () => import('@/pages/festivals').then((m) => ({ Component: m.FestivalListPage })) },
      // 병원·약국은 같은 페이지를 kind만 바꿔 씁니다. 라우트마다 컴포넌트가 달라서 메뉴를 오가면 화면 상태가 새로 시작됩니다.
      {
        path: 'hospitals',
        lazy: () =>
          import('@/pages/places').then(({ PlaceListPage }) => ({ Component: () => <PlaceListPage kind="hospital" /> })),
      },
      {
        path: 'pharmacies',
        lazy: () =>
          import('@/pages/places').then(({ PlaceListPage }) => ({ Component: () => <PlaceListPage kind="pharmacy" /> })),
      },
      // /community/new는 목록 위에 관리자 글쓰기 팝업을 띄웁니다.
      {
        path: 'community',
        lazy: () => import('@/pages/community').then((m) => ({ Component: m.PostListPage })),
        children: [{ path: 'new', element: null }],
      },
      { path: 'community/:id', lazy: () => import('@/pages/community').then((m) => ({ Component: m.PostDetailPage })) },
      { path: 'community/:id/edit', lazy: () => import('@/pages/community').then((m) => ({ Component: m.PostEditPage })) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })

export function AppRouter() {
  return <RouterProvider router={router} />
}
