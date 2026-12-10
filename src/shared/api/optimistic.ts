import type { QueryKey } from '@tanstack/react-query'
import { queryClient } from './queryClient'

/**
 * 목록 캐시의 한 항목을 먼저 바꿔 화면에 바로 반영하고, 요청이 실패하면 되돌리는 mutation 옵션.
 * 노출 ON/OFF 스위치처럼 즉시 반응해야 하는 곳에 씁니다.
 */
export function optimisticListPatch<T extends { id: string }, V>(queryKey: QueryKey, toPatch: (vars: V) => { id: string; patch: Partial<T> }) {
  return {
    onMutate: async (vars: V) => {
      await queryClient.cancelQueries({ queryKey })
      const prev = queryClient.getQueryData<T[]>(queryKey)
      const { id, patch } = toPatch(vars)
      queryClient.setQueryData<T[]>(queryKey, (list) => list?.map((x) => (x.id === id ? { ...x, ...patch } : x)))
      return { prev }
    },
    onError: (_err: unknown, _vars: V, result: { prev?: T[] } | undefined) => {
      if (result?.prev) queryClient.setQueryData(queryKey, result.prev)
    },
  }
}
