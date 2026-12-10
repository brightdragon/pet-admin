import type { Comment, EventLink, Festival, HealthRecord, Owner, Pet, Place, Post } from './types'
import { safeStorage } from '@/shared/lib/storage'

// 목업 저장소: localStorage에 저장해 새로고침 후에도 유지됩니다.
// 실제 API로 교체할 때는 api/*.ts 함수 내부만 fetch로 바꾸면 됩니다.

const KEY = 'pet-admin-db-v1'

interface Db {
  owners: Owner[]
  pets: Pet[]
  records: HealthRecord[]
  eventLinks: EventLink[]
  festivals: Festival[]
  places: Place[]
  posts: Post[]
  comments: Comment[]
}

const seedOwners: Owner[] = [
  ['김민지', 'minji@example.com', '010-1234-5678', '서울시 강남구', 'active', '2026-01-12'],
  ['이준호', 'junho@example.com', '010-2345-6789', '서울시 마포구', 'active', '2026-02-03'],
  ['박서연', 'seoyeon@example.com', '010-3456-7890', '경기도 성남시', 'active', '2026-03-21'],
  ['최도윤', 'doyun@example.com', '010-4567-8901', '부산시 해운대구', 'inactive', '2026-04-15'],
  ['정하은', 'haeun@example.com', '010-5678-9012', '인천시 연수구', 'active', '2026-06-08'],
  ['강지후', 'jihu@example.com', '010-6789-0123', '대구시 수성구', 'active', '2026-09-30'],
].map(([name, email, phone, address, status, createdAt], i) => ({
  id: `o${i + 1}`,
  name,
  email,
  phone,
  address,
  status: status as Owner['status'],
  createdAt,
}))

const seedPets: Pet[] = [
  ['초코', 'dog', '푸들', 'male', '2021-05-10', 4.2, true, 'o1', '슬개골 주의', '2026-01-12'],
  ['나비', 'cat', '코리안숏헤어', 'female', '2020-03-02', 3.8, true, 'o1', '', '2026-01-20'],
  ['보리', 'dog', '시바견', 'male', '2022-11-21', 9.5, false, 'o2', '', '2026-02-03'],
  ['콩이', 'dog', '말티즈', 'female', '2019-07-14', 3.1, true, 'o3', '노령견, 정기검진', '2026-03-21'],
  ['레오', 'cat', '러시안블루', 'male', '2023-01-05', 4.6, true, 'o3', '', '2026-04-02'],
  ['두부', 'other', '햄스터', 'male', '2025-08-01', 0.1, false, 'o4', '', '2026-04-15'],
  ['망고', 'dog', '골든리트리버', 'female', '2020-12-25', 27.3, true, 'o5', '알러지 있음', '2026-06-08'],
  ['치즈', 'cat', '먼치킨', 'female', '2024-02-17', 2.9, false, 'o6', '', '2026-09-30'],
  ['호두', 'dog', '웰시코기', 'male', '2023-06-30', 12.4, true, 'o6', '', '2026-11-11'],
].map(([name, species, breed, gender, birthDate, weight, neutered, ownerId, memo, createdAt], i) => ({
  id: `p${i + 1}`,
  name,
  species,
  breed,
  gender,
  birthDate,
  weight,
  neutered,
  ownerId,
  memo,
  createdAt,
})) as Pet[]

const seedRecords: HealthRecord[] = (
  [
    ['p1', 'vaccination', '2026-03-10', '종합백신(DHPPL)', '행복동물병원', '김수의', 45000, '2027-03-10', ''],
    ['p1', 'treatment', '2026-08-02', '슬개골 탈구 검진', '행복동물병원', '김수의', 80000, '', '2기, 체중 관리 권장'],
    ['p2', 'vaccination', '2025-12-20', '종합백신(FVRCP)', '냥이메디컬센터', '이수의', 40000, '2026-12-20', ''],
    ['p3', 'vaccination', '2025-11-30', '광견병', '마포24시동물병원', '박수의', 30000, '2026-11-30', ''],
    ['p4', 'treatment', '2026-10-15', '정기 건강검진', '분당동물의료센터', '최수의', 150000, '', '혈액검사 정상, 치석 있음'],
    ['p4', 'vaccination', '2026-10-15', '종합백신(DHPPL)', '분당동물의료센터', '최수의', 45000, '2027-10-15', ''],
    ['p7', 'vaccination', '2026-11-01', '심장사상충 예방', '연수동물병원', '정수의', 25000, '2026-12-01', '매월 투약'],
    ['p7', 'treatment', '2026-11-20', '피부 알러지', '연수동물병원', '정수의', 65000, '', '약 7일 처방'],
    ['p9', 'vaccination', '2026-11-18', '종합백신(DHPPL) 3차', '수성동물병원', '강수의', 45000, '2026-12-16', ''],
  ] as const
).map(([petId, type, date, title, hospital, vet, cost, nextDueDate, notes], i) => ({
  id: `r${i + 1}`,
  petId,
  type,
  date,
  title,
  hospital,
  vet,
  cost,
  nextDueDate,
  notes,
  createdAt: date,
}))

const seedEventLinks: EventLink[] = (
  [
    ['naver_blog', '겨울맞이 반려동물 건강검진 이벤트 후기', 'https://blog.naver.com/petadmin/223000000001', true, '2026-11-20'],
    ['instagram', '#우리집댕냥이 사진 공모전', 'https://www.instagram.com/p/C0petadmin01/', true, '2026-11-25'],
    ['youtube', '강아지 겨울 산책 꿀팁', 'https://www.youtube.com/watch?v=dQw4petadm1', true, '2026-12-01'],
    ['naver_blog', '가을 접종 할인 이벤트 (종료)', 'https://blog.naver.com/petadmin/222900000002', false, '2026-09-10'],
  ] as const
).map(([platform, title, url, visible, date], i) => ({
  id: `e${i + 1}`,
  platform,
  title,
  url,
  visible,
  order: i + 1,
  createdAt: date,
  updatedAt: date,
}))

const seedFestivals: Festival[] = (
  [
    ['2026 서울 반려동물 한마당', '펫어드민 축제위원회', '2026-12-05', '2026-12-14', '올림픽공원 평화의광장', '서울시 송파구 올림픽로 424', 37.5206, 127.1214, '무료', '반려동물 건강검진 부스, 어질리티 체험, 입양 캠페인이 함께하는 연말 축제입니다.', true],
    ['댕댕 크리스마스 마켓', '마포구 반려문화센터', '2026-12-20', '2026-12-25', '망원한강공원', '서울시 마포구 마포나루길 467', 37.5554, 126.8950, '무료 (일부 체험 유료)', '반려동물 용품 플리마켓과 크리스마스 포토존 운영.', true],
    ['2027 봄 펫 페스티벌', '펫어드민 축제위원회', '2027-04-10', '2027-04-12', '킨텍스 제2전시장', '경기도 고양시 일산서구 킨텍스로 217-59', 37.6658, 126.7452, '사전예약 5,000원', '봄맞이 대형 반려동물 박람회.', false],
    ['가을 냥냥 페어', '부산 반려동물협회', '2026-10-03', '2026-10-05', '벡스코 제1전시장', '부산시 해운대구 APEC로 55', 35.1689, 129.1360, '8,000원', '고양이 전문 박람회.', true],
  ] as const
).map(([title, organizer, startDate, endDate, venue, address, lat, lng, fee, description, visible], i) => ({
  id: `f${i + 1}`,
  title,
  organizer,
  startDate,
  endDate,
  venue,
  address,
  lat,
  lng,
  fee,
  description,
  linkUrl: '',
  imageUrl: '',
  visible,
  createdAt: '2026-09-01',
  updatedAt: '2026-09-01',
}))

const seedPlaces: Place[] = (
  [
    ['hospital', '행복동물병원', '02-555-1234', '서울시 강남구 테헤란로 123', '2층', 37.5009, 127.0363, '평일 09:00~20:00 / 토 09:00~15:00', '일요일, 공휴일', false, ['주차가능', '고양이친화']],
    ['hospital', '마포24시동물병원', '02-333-2424', '서울시 마포구 월드컵로 45', '1층', 37.5563, 126.9104, '24시간', '연중무휴', true, ['24시', '응급진료', 'CT/MRI']],
    ['hospital', '분당동물의료센터', '031-777-8888', '경기도 성남시 분당구 정자일로 10', '3~4층', 37.3670, 127.1080, '매일 10:00~21:00', '설·추석 당일', false, ['야간진료', '정형외과']],
    ['hospital', '연수동물병원', '032-811-0000', '인천시 연수구 컨벤시아대로 100', '', 37.3891, 126.6430, '평일 10:00~19:00', '일요일', false, []],
    ['pharmacy', '튼튼동물약국', '02-555-7777', '서울시 강남구 역삼로 200', '1층', 37.4960, 127.0390, '평일 09:00~21:00 / 토 10:00~18:00', '일요일', false, ['심장사상충약', '처방전 조제']],
    ['pharmacy', '망원펫약국', '02-322-1111', '서울시 마포구 망원로 50', '', 37.5560, 126.9020, '매일 10:00~22:00', '연중무휴', false, ['야간영업']],
    ['pharmacy', '정자동물약국', '031-711-2222', '경기도 성남시 분당구 정자일로 20', '1층', 37.3660, 127.1090, '평일 09:00~19:00', '주말', false, []],
  ] as const
).map(([kind, name, phone, address, addressDetail, lat, lng, hours, closedDays, is24h, tags], i) => ({
  id: `pl${i + 1}`,
  kind,
  name,
  phone,
  address,
  addressDetail,
  lat,
  lng,
  hours,
  closedDays,
  is24h,
  tags: [...tags],
  homepage: '',
  visible: i !== 3,
  createdAt: '2026-08-01',
  updatedAt: '2026-08-01',
}))

const seedPosts: Post[] = (
  [
    ['notice', '커뮤니티 이용 규칙 안내', '서로 존중하는 커뮤니티를 위해 아래 규칙을 지켜주세요.\n\n1. 욕설·비방 금지\n2. 광고·홍보 금지\n3. 개인정보 노출 금지\n\n위반 시 게시글이 숨김 처리될 수 있습니다.', 'admin', '관리자', 512, 12, 'published', true, [], '2026-09-01'],
    ['free', '초코랑 한강 산책 다녀왔어요', '날씨가 좋아서 망원한강공원 다녀왔어요! 사람이 많지 않아서 좋았습니다.', 'o1', '김민지', 88, 15, 'published', false, [], '2026-11-28'],
    ['qna', '고양이 종합백신 몇 년마다 맞추나요?', '나비가 내년에 접종 예정인데 성묘는 매년 맞춰야 하는지 궁금합니다.', 'o1', '김민지', 45, 2, 'published', false, [], '2026-12-02'],
    ['review', '마포24시동물병원 야간진료 후기', '새벽에 보리가 갑자기 토해서 다녀왔는데 친절하게 봐주셨어요.', 'o2', '이준호', 130, 21, 'published', false, [], '2026-11-15'],
    ['free', '[광고] 강아지 사료 최저가 판매합니다', '최저가 사료 판매! 연락주세요 010-0000-0000', 'o4', '최도윤', 20, 0, 'published', false, ['광고/홍보', '광고/홍보', '스팸'], '2026-12-07'],
    ['free', '산책 중 목줄 안 하는 분들 너무하네요', '오늘도 목줄 없이 다니는 대형견 때문에 깜짝 놀랐습니다...', 'o5', '정하은', 76, 9, 'published', false, ['욕설/비방'], '2026-12-06'],
    ['qna', '웰시코기 털빠짐 관리 팁 있을까요?', '호두 털이 너무 많이 빠져요 ㅠㅠ', 'o6', '강지후', 34, 3, 'hidden', false, [], '2026-12-01'],
  ] as const
).map(([board, title, content, authorId, authorName, views, likes, status, pinned, reports, date], i) => ({
  id: `post${i + 1}`,
  board,
  title,
  content,
  authorId,
  authorName,
  views,
  likes,
  status,
  pinned,
  reports: [...reports],
  createdAt: date,
  updatedAt: date,
}))

const seedComments: Comment[] = (
  [
    ['post2', 'o2', '이준호', '저도 주말에 가봐야겠네요!', 'published', [], '2026-11-28'],
    ['post2', 'o3', '박서연', '초코 너무 귀여워요 ㅎㅎ', 'published', [], '2026-11-29'],
    ['post3', 'o3', '박서연', '보통 기초접종 후에는 1~3년 주기라고 들었어요. 병원에 꼭 확인해 보세요.', 'published', [], '2026-12-02'],
    ['post4', 'o5', '정하은', '정보 감사합니다. 저장해둘게요.', 'published', [], '2026-11-16'],
    ['post6', 'o4', '최도윤', '그럼 산책을 하지 마시던가요 ㅋㅋ', 'published', ['욕설/비방', '욕설/비방'], '2026-12-06'],
    ['post6', 'o1', '김민지', '공감합니다. 서로 조심했으면 좋겠어요.', 'published', [], '2026-12-07'],
  ] as const
).map(([postId, authorId, authorName, content, status, reports, date], i) => ({
  id: `c${i + 1}`,
  postId,
  authorId,
  authorName,
  content,
  status,
  reports: [...reports],
  createdAt: date,
}))

/** 나중에 추가된 컬렉션: 기존 저장 데이터에 없으면 시드로 채웁니다. */
const LATER_SEEDS = { festivals: seedFestivals, places: seedPlaces, posts: seedPosts, comments: seedComments }

function load(): Db {
  const raw = safeStorage.get(KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Db
      // 기록 기능 추가 전 저장된 데이터에는 records가 없으므로 시드를 채워 넣습니다.
      if (!parsed.records) {
        parsed.records = seedRecords.filter((r) => parsed.pets.some((p) => p.id === r.petId))
        safeStorage.set(KEY, JSON.stringify(parsed))
      }
      // 이벤트 링크 기능 추가 전 저장된 데이터에도 시드를 채워 넣습니다.
      if (!parsed.eventLinks) {
        parsed.eventLinks = seedEventLinks
        safeStorage.set(KEY, JSON.stringify(parsed))
      }
      // 노출 순서 기능 추가 전 링크에는 order가 없으므로, 기존 표시 순서(최근 수정순)대로 매깁니다.
      if (parsed.eventLinks.some((l) => typeof l.order !== 'number')) {
        parsed.eventLinks = [...parsed.eventLinks]
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
          .map((l, i) => ({ ...l, order: i + 1 }))
        safeStorage.set(KEY, JSON.stringify(parsed))
      }
      let filled = false
      for (const [key, seed] of Object.entries(LATER_SEEDS)) {
        const k = key as keyof typeof LATER_SEEDS
        if (!parsed[k]) {
          ;(parsed as unknown as Record<string, unknown>)[k] = seed
          filled = true
        }
      }
      if (filled) safeStorage.set(KEY, JSON.stringify(parsed))
      return parsed
    } catch {
      /* 손상된 데이터면 시드로 초기화 */
    }
  }
  const db: Db = { owners: seedOwners, pets: seedPets, records: seedRecords, eventLinks: seedEventLinks, ...LATER_SEEDS }
  safeStorage.set(KEY, JSON.stringify(db))
  return db
}

let db = load()

export function getDb(): Db {
  return db
}

export function saveDb(next: Db) {
  db = next
  safeStorage.set(KEY, JSON.stringify(db))
}

export function resetDb() {
  safeStorage.remove(KEY)
  db = load()
}

export const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms))

export const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const today = () => new Date().toISOString().slice(0, 10)
