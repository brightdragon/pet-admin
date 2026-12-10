import { useMutation, useQuery } from '@tanstack/react-query'
import { optimisticListPatch } from '@/shared/api'
import type { Place, PlaceKind } from '../model/types'
import { createPlace, deletePlaces, listPlaces, type PlaceInput, updatePlace } from './placeApi'

export const placeKeys = {
  all: ['places'] as const,
  list: (kind: PlaceKind) => [...placeKeys.all, 'list', kind] as const,
}

export const usePlaces = (kind: PlaceKind) => useQuery({ queryKey: placeKeys.list(kind), queryFn: () => listPlaces(kind) })

export const useCreatePlace = () => useMutation({ mutationFn: createPlace })
export const useUpdatePlace = () =>
  useMutation({ mutationFn: ({ id, input }: { id: string; input: Partial<PlaceInput> }) => updatePlace(id, input) })
/** 노출 ON/OFF. 화면에 먼저 반영하고 실패하면 되돌립니다. */
export const useSetPlaceVisible = (kind: PlaceKind) =>
  useMutation({
    mutationFn: ({ id, visible }: { id: string; visible: boolean }) => updatePlace(id, { visible }),
    ...optimisticListPatch<Place, { id: string; visible: boolean }>(placeKeys.list(kind), ({ id, visible }) => ({ id, patch: { visible } })),
  })
export const useDeletePlaces = () => useMutation({ mutationFn: deletePlaces })
