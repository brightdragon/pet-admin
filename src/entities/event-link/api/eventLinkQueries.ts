import { useMutation, useQuery } from '@tanstack/react-query'
import { optimisticListPatch } from '@/shared/api'
import type { EventLink } from '../model/types'
import {
  createEventLink,
  deleteEventLinks,
  type EventLinkInput,
  listEventLinks,
  reorderEventLinks,
  setEventLinkVisible,
  updateEventLink,
} from './eventLinkApi'

export const eventLinkKeys = {
  all: ['eventLinks'] as const,
  list: () => [...eventLinkKeys.all, 'list'] as const,
}

export const useEventLinks = () => useQuery({ queryKey: eventLinkKeys.list(), queryFn: listEventLinks })

export const useCreateEventLink = () => useMutation({ mutationFn: createEventLink })
export const useUpdateEventLink = () =>
  useMutation({ mutationFn: ({ id, input }: { id: string; input: Partial<EventLinkInput> }) => updateEventLink(id, input) })
/** 노출 ON/OFF. 화면에 먼저 반영하고 실패하면 되돌립니다. */
export const useSetEventLinkVisible = () =>
  useMutation({
    mutationFn: ({ id, visible }: { id: string; visible: boolean }) => setEventLinkVisible(id, visible),
    ...optimisticListPatch<EventLink, { id: string; visible: boolean }>(eventLinkKeys.list(), ({ id, visible }) => ({ id, patch: { visible } })),
  })
export const useDeleteEventLinks = () => useMutation({ mutationFn: deleteEventLinks })
export const useReorderEventLinks = () => useMutation({ mutationFn: reorderEventLinks })
