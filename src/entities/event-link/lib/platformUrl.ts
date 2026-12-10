const PLATFORM_HOSTS: Record<string, string[]> = {
  naver_blog: ['blog.naver.com', 'm.blog.naver.com'],
  instagram: ['instagram.com', 'www.instagram.com'],
  youtube: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'],
}

export const PLATFORM_URL_EXAMPLE: Record<string, string> = {
  naver_blog: 'https://blog.naver.com/아이디/글번호',
  instagram: 'https://www.instagram.com/p/게시물ID/',
  youtube: 'https://www.youtube.com/watch?v=영상ID',
}

/** 플랫폼에 맞는 주소인지 확인. 문제가 없으면 null, 있으면 오류 메시지 */
export function validatePlatformUrl(platform: string, url: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(url.trim())
  } catch {
    return '올바른 주소 형식이 아닙니다. https:// 로 시작하는 전체 주소를 입력하세요.'
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return 'http(s) 주소만 등록할 수 있습니다.'
  if (!PLATFORM_HOSTS[platform]?.includes(parsed.hostname.toLowerCase())) {
    return `선택한 플랫폼의 주소가 아닙니다. 예: ${PLATFORM_URL_EXAMPLE[platform]}`
  }
  return null
}
