import { MutationCache, QueryClient } from '@tanstack/react-query'

/**
 * 앱 전체에서 쓰는 QueryClient.
 *
 * 저장·삭제(mutation)가 성공하면 모든 조회를 '오래됨'으로 표시해, 화면에 보이는 목록만 다시 불러옵니다.
 * 반려동물을 지우면 기록도 지워지는 것처럼 데이터가 서로 얽혀 있어서,
 * 화면마다 무엇을 새로고침할지 따로 챙기지 않아도 되게 하는 방식입니다.
 * 실제 API를 붙여 요청 비용이 커지면 mutation마다 meta로 범위를 좁히면 됩니다.
 */
export const queryClient: QueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
  mutationCache: new MutationCache({
    onSuccess: () => queryClient.invalidateQueries(),
  }),
})
