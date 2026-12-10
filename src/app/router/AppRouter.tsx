import { createBrowserRouter, createMemoryRouter, RouterProvider } from 'react-router'
import { PostDetailPage, PostFormPage, PostListPage } from '@/pages/community'
import { DashboardPage } from '@/pages/dashboard'
import { EventLinkListPage } from '@/pages/event-links'
import { FestivalListPage } from '@/pages/festivals'
import { LoginPage } from '@/pages/login'
import { NotFoundPage } from '@/pages/not-found'
import { OwnerFormPage, OwnerListPage } from '@/pages/owners'
import { PetDetailPage, PetListPage } from '@/pages/pets'
import { PlaceListPage } from '@/pages/places'
import { RecordListPage } from '@/pages/records'
import { AdminLayout } from '@/widgets/admin-layout'
import { RequireAuth } from './RequireAuth'

const routes = [
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      // /pets/new는 목록 위에 등록 팝업을 띄웁니다. 같은 라우트 안이라 팝업을 열고 닫아도 목록이 다시 그려지지 않습니다.
      { path: 'pets', element: <PetListPage />, children: [{ path: 'new', element: null }] },
      { path: 'pets/:id', element: <PetDetailPage /> },
      { path: 'owners', element: <OwnerListPage /> },
      { path: 'owners/new', element: <OwnerFormPage /> },
      { path: 'owners/:id', element: <OwnerFormPage /> },
      { path: 'records', element: <RecordListPage /> },
      { path: 'events', element: <EventLinkListPage /> },
      { path: 'festivals', element: <FestivalListPage /> },
      // key를 달리 줘서 병원 ↔ 약국 메뉴를 오갈 때 화면 상태가 새로 시작되게 합니다.
      { path: 'hospitals', element: <PlaceListPage key="hospital" kind="hospital" /> },
      { path: 'pharmacies', element: <PlaceListPage key="pharmacy" kind="pharmacy" /> },
      { path: 'community', element: <PostListPage /> },
      { path: 'community/new', element: <PostFormPage /> },
      { path: 'community/:id', element: <PostDetailPage /> },
      { path: 'community/:id/edit', element: <PostFormPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

// 공유용 빌드(--mode share)는 주소창을 쓸 수 없는 환경에서 열리므로 메모리 라우터를 씁니다.
const router = import.meta.env.MODE === 'share' ? createMemoryRouter(routes) : createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })

export function AppRouter() {
  return <RouterProvider router={router} />
}
