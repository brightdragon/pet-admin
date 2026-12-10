import type { RecordType } from '@/shared/api'

export type { HealthRecord, RecordType } from '@/shared/api'

export const RECORD_TYPE_LABEL: Record<RecordType, string> = { treatment: '진료', vaccination: '접종' }
