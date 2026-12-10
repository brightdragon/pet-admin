import type { LinkPlatform } from '@/shared/api'

export type { EventLink, LinkPlatform } from '@/shared/api'

export const PLATFORM_LABEL: Record<LinkPlatform, string> = {
  naver_blog: '네이버 블로그',
  instagram: '인스타그램',
  youtube: '유튜브',
}
