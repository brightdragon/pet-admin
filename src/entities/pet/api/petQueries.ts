import { useMutation, useQuery } from '@tanstack/react-query'
import { createPet, deletePets, getPet, listPets, type PetInput, updatePet } from './petApi'

export const petKeys = {
  all: ['pets'] as const,
  list: () => [...petKeys.all, 'list'] as const,
  detail: (id: string) => [...petKeys.all, 'detail', id] as const,
}

export const usePets = () => useQuery({ queryKey: petKeys.list(), queryFn: listPets })

/** 없는 id면 data가 null입니다. */
export const usePet = (id: string | undefined) =>
  useQuery({ queryKey: petKeys.detail(id ?? ''), queryFn: async () => (await getPet(id!)) ?? null, enabled: !!id })

export const useCreatePet = () => useMutation({ mutationFn: createPet })
export const useUpdatePet = () => useMutation({ mutationFn: ({ id, input }: { id: string; input: PetInput }) => updatePet(id, input) })
export const useDeletePets = () => useMutation({ mutationFn: deletePets })
