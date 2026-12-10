/** 생년월일(YYYY-MM-DD)로 나이(년) 계산 */
export function ageFrom(birthDate: string): number {
  const b = new Date(birthDate)
  const now = new Date()
  let age = now.getFullYear() - b.getFullYear()
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) age--
  return Math.max(age, 0)
}
