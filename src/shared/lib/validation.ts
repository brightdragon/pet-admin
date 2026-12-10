/** http(s) 주소인지 확인. 비어 있으면 통과 */
export function validateOptionalUrl(url: string): string | null {
  if (!url.trim()) return null
  try {
    const u = new URL(url.trim())
    return u.protocol === 'https:' || u.protocol === 'http:' ? null : 'http(s) 주소만 입력할 수 있습니다.'
  } catch {
    return 'https:// 로 시작하는 전체 주소를 입력하세요.'
  }
}
