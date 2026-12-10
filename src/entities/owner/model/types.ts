import type { OwnerStatus } from '@/shared/api'

export type { Owner, OwnerStatus } from '@/shared/api'

export const OWNER_STATUS_LABEL: Record<OwnerStatus, string> = { active: '활성', inactive: '휴면' }
