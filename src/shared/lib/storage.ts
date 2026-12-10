/**
 * localStorage를 안전하게 쓰는 래퍼.
 * 공유용 페이지(샌드박스 iframe)나 시크릿 모드처럼 저장소가 막힌 환경에서도 앱이 멈추지 않게 합니다.
 */
export const safeStorage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value)
    } catch {
      /* 저장이 막힌 환경: 메모리 상태로만 동작 */
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key)
    } catch {
      /* noop */
    }
  },
}
