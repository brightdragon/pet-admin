/** 대한민국 범위의 좌표인지 확인 (대략적인 경계) */
export function validateKoreaCoords(lat: number | null, lng: number | null): string | null {
  if (lat === null || lng === null || Number.isNaN(lat) || Number.isNaN(lng)) return '위도와 경도를 모두 입력하세요.'
  if (lat < 33 || lat > 39 || lng < 124 || lng > 132) return '대한민국 범위의 좌표가 아닙니다. 위도 33~39, 경도 124~132 사이여야 합니다.'
  return null
}

/** 카카오맵에서 좌표 위치 보기 (API 키 불필요) */
export function kakaoMapPinUrl(name: string, lat: number, lng: number) {
  return `https://map.kakao.com/link/map/${encodeURIComponent(name)},${lat},${lng}`
}

/** 카카오맵에서 주소 검색 (좌표 확인용) */
export function kakaoMapSearchUrl(query: string) {
  return `https://map.kakao.com/?q=${encodeURIComponent(query)}`
}
