import { useMutation, useQuery } from '@tanstack/react-query'
import { createOwner, deleteOwners, getOwner, listOwners, type OwnerInput, updateOwner } from './ownerApi'

export const ownerKeys = {
  all: ['owners'] as const,
  list: () => [...ownerKeys.all, 'list'] as const,
  detail: (id: string) => [...ownerKeys.all, 'detail', id] as const,
}

export const useOwners = () => useQuery({ queryKey: ownerKeys.list(), queryFn: listOwners })

/** 없는 id면 data가 null입니다. */
export const useOwner = (id: string | undefined) =>
  useQuery({ queryKey: ownerKeys.detail(id ?? ''), queryFn: async () => (await getOwner(id!)) ?? null, enabled: !!id })

export const useCreateOwner = () => useMutation({ mutationFn: createOwner })
export const useUpdateOwner = () =>
  useMutation({ mutationFn: ({ id, input }: { id: string; input: OwnerInput }) => updateOwner(id, input) })
export const useDeleteOwners = () => useMutation({ mutationFn: deleteOwners })
