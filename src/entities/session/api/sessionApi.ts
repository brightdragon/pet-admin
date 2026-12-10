import { delay } from '@/shared/api'

export interface AdminUser {
  email: string
  name: string
}

// 목업 계정. 실제 인증 API로 교체하세요.
const MOCK_ACCOUNT = { email: 'admin@pet.com', password: 'admin1234', name: '관리자' }

export async function login(email: string, password: string): Promise<{ token: string; user: AdminUser }> {
  await delay(400)
  if (email !== MOCK_ACCOUNT.email || password !== MOCK_ACCOUNT.password) {
    throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.')
  }
  return { token: 'mock-token', user: { email, name: MOCK_ACCOUNT.name } }
}
