import type { PetInput } from '@/entities/pet'

/** 등록 폼의 초기값 */
export const EMPTY_PET: PetInput = {
  name: '',
  species: 'dog',
  breed: '',
  gender: 'male',
  birthDate: '',
  weight: 0,
  neutered: false,
  ownerId: '',
  memo: '',
}
