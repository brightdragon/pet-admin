import type { Gender, Species } from '@/shared/api'

export type { Gender, Pet, Species } from '@/shared/api'

export const SPECIES_LABEL: Record<Species, string> = { dog: '강아지', cat: '고양이', other: '기타' }
export const GENDER_LABEL: Record<Gender, string> = { male: '수컷', female: '암컷' }
