import { useMutation, useQuery } from '@tanstack/react-query'
import { createRecord, deleteRecords, listRecords, type RecordInput, updateRecord } from './recordApi'

export const recordKeys = {
  all: ['records'] as const,
  /** petId가 없으면 전체 기록 */
  list: (petId?: string) => [...recordKeys.all, 'list', petId ?? 'all'] as const,
}

export const useRecords = (petId?: string) => useQuery({ queryKey: recordKeys.list(petId), queryFn: () => listRecords(petId) })

export const useCreateRecord = () => useMutation({ mutationFn: createRecord })
export const useUpdateRecord = () =>
  useMutation({ mutationFn: ({ id, input }: { id: string; input: RecordInput }) => updateRecord(id, input) })
export const useDeleteRecords = () => useMutation({ mutationFn: deleteRecords })
