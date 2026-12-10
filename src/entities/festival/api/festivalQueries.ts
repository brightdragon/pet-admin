import { useMutation, useQuery } from '@tanstack/react-query'
import { optimisticListPatch } from '@/shared/api'
import type { Festival } from '../model/types'
import { createFestival, deleteFestivals, type FestivalInput, listFestivals, updateFestival } from './festivalApi'

export const festivalKeys = {
  all: ['festivals'] as const,
  list: () => [...festivalKeys.all, 'list'] as const,
}

export const useFestivals = () => useQuery({ queryKey: festivalKeys.list(), queryFn: listFestivals })

export const useCreateFestival = () => useMutation({ mutationFn: createFestival })
export const useUpdateFestival = () =>
  useMutation({ mutationFn: ({ id, input }: { id: string; input: Partial<FestivalInput> }) => updateFestival(id, input) })
/** 노출 ON/OFF. 화면에 먼저 반영하고 실패하면 되돌립니다. */
export const useSetFestivalVisible = () =>
  useMutation({
    mutationFn: ({ id, visible }: { id: string; visible: boolean }) => updateFestival(id, { visible }),
    ...optimisticListPatch<Festival, { id: string; visible: boolean }>(festivalKeys.list(), ({ id, visible }) => ({ id, patch: { visible } })),
  })
export const useDeleteFestivals = () => useMutation({ mutationFn: deleteFestivals })
