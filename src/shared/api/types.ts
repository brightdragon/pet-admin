// 백엔드(목업 DB)와 주고받는 데이터 타입(DTO). 화면에서는 entities/* 에서 가져다 씁니다.

export type Species = 'dog' | 'cat' | 'other'
export type Gender = 'male' | 'female'
export type OwnerStatus = 'active' | 'inactive'

export interface Owner {
  id: string
  name: string
  email: string
  phone: string
  address: string
  status: OwnerStatus
  createdAt: string
}

export interface Pet {
  id: string
  name: string
  species: Species
  breed: string
  gender: Gender
  birthDate: string
  weight: number
  neutered: boolean
  ownerId: string
  memo: string
  createdAt: string
}

export type RecordType = 'treatment' | 'vaccination'

/** 진료·접종 기록 */
export interface HealthRecord {
  id: string
  petId: string
  type: RecordType
  /** 진료일/접종일 (YYYY-MM-DD) */
  date: string
  /** 진료: 진단/진료 내용, 접종: 백신명 */
  title: string
  hospital: string
  vet: string
  /** 비용(원) */
  cost: number
  /** 다음 접종 예정일 (접종 기록만, 없으면 빈 문자열) */
  nextDueDate: string
  notes: string
  createdAt: string
}

export type LinkPlatform = 'naver_blog' | 'instagram' | 'youtube'

/** 이벤트 컨텐츠 영역에 노출할 외부 링크 */
export interface EventLink {
  id: string
  platform: LinkPlatform
  title: string
  url: string
  /** true(ON)면 노출, false(OFF)면 미노출 */
  visible: boolean
  /** 노출 순서 (작을수록 먼저 노출) */
  order: number
  createdAt: string
  updatedAt: string
}

/* ───────── 축제 ───────── */

export interface Festival {
  id: string
  title: string
  organizer: string
  startDate: string
  endDate: string
  /** 장소명 (예: 올림픽공원 평화의광장) */
  venue: string
  address: string
  lat: number | null
  lng: number | null
  /** 입장료 안내 (예: 무료, 사전예약 5,000원) */
  fee: string
  description: string
  /** 공식 홈페이지/안내 페이지 */
  linkUrl: string
  /** 포스터 이미지 주소 */
  imageUrl: string
  visible: boolean
  createdAt: string
  updatedAt: string
}

export type FestivalStatus = 'upcoming' | 'ongoing' | 'ended'

/* ───────── 병원·약국 ───────── */

export type PlaceKind = 'hospital' | 'pharmacy'

export interface Place {
  id: string
  kind: PlaceKind
  name: string
  phone: string
  address: string
  addressDetail: string
  lat: number
  lng: number
  /** 운영시간 안내 (예: 평일 09:00~19:00 / 토 09:00~14:00) */
  hours: string
  /** 휴무일 안내 */
  closedDays: string
  is24h: boolean
  /** 특징 태그 (예: 야간진료, 고양이친화, 주차가능) */
  tags: string[]
  homepage: string
  visible: boolean
  createdAt: string
  updatedAt: string
}

/* ───────── 커뮤니티 ───────── */

export type BoardType = 'notice' | 'free' | 'qna' | 'review'

export type ContentStatus = 'published' | 'hidden'

export interface Post {
  id: string
  board: BoardType
  title: string
  content: string
  /** 작성자 회원 id. 관리자가 쓴 글은 'admin' */
  authorId: string
  authorName: string
  views: number
  likes: number
  status: ContentStatus
  /** 목록 상단 고정 */
  pinned: boolean
  /** 처리하지 않은 신고 사유 목록 (비어 있으면 신고 없음) */
  reports: string[]
  createdAt: string
  updatedAt: string
}

export interface Comment {
  id: string
  postId: string
  authorId: string
  authorName: string
  content: string
  status: ContentStatus
  reports: string[]
  createdAt: string
}
