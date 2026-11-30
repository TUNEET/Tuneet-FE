import type { DistanceRange } from '@/types/user'

export type DemoUser = {
  id: number
  email: string
  nickname: string | null
  profilePicture: string | null
  profileMusicId: string | null
  genres: string[]
  artistIds: string[]
  musicIds: string[]
  distanceRange: DistanceRange | null
  settings: {
    locationVisible: boolean
    letterReceivable: boolean
    platformConnected: boolean
    termsAgreed: boolean
    privacyAgreed: boolean
    locationAgreed: boolean
  }
  createdAt: string
}

export type DemoLike = {
  id: number
  userId: number
  musicId: string
  source: 'IN_APP' | 'YOUTUBE_MUSIC'
  likedAt: string
}

export type DemoFeed = {
  id: number
  userId: number
  musicId: string
  content: string
  createdAt: string
}

export type DemoFeedMessage = {
  id: number
  feedId: number
  senderId: number
  musicId: string
  content: string
  createdAt: string
  hiddenBySender: boolean
}

export type DemoFeedReply = {
  id: number
  feedMessageId: number
  senderId: number
  musicId: string
  content: string
  createdAt: string
  hiddenBySender: boolean
}

export type DemoNotification = {
  id: number
  userId: number
  type: 'FEED_MESSAGE' | 'LETTER' | 'FEED_MESSAGE_REPLY'
  senderId: number
  feedId: number | null
  feedMessageId: number | null
  replyId: number | null
  letterId: number | null
  isRead: boolean
  createdAt: string
}

export type DemoLetter = {
  id: number
  senderId: number
  receiverId: number
  musicId: string
  content: string
  isRandom: boolean
  parentId: number | null
  isRead: boolean
  createdAt: string
  deletedByReceiver: boolean
  deletedBySender: boolean
}

export type DemoRoom = {
  id: number
  title: string
  description: string | null
  picture: string | null
  password: string | null
  inviteCode: string
  createdAt: string
}

export type DemoRoomMember = {
  roomId: number
  userId: number
  role: 'OWNER' | 'MEMBER'
  joinedAt: string
}

export type DemoRoomPost = {
  id: number
  roomId: number
  userId: number
  musicId: string
  content: string
  createdAt: string
}

export type DemoPlaylistItem = {
  id: number
  roomId: number
  userId: number
  musicId: string
  position: number
}

export type DemoBlock = { userId: number; targetId: number; blockedAt: string }

export type DemoDB = {
  version: number
  seq: number
  users: DemoUser[]
  blocks: DemoBlock[]
  likes: DemoLike[]
  feeds: DemoFeed[]
  feedMessages: DemoFeedMessage[]
  replies: DemoFeedReply[]
  notifications: DemoNotification[]
  letters: DemoLetter[]
  rooms: DemoRoom[]
  roomMembers: DemoRoomMember[]
  roomPosts: DemoRoomPost[]
  playlists: DemoPlaylistItem[]
  recommendedAt: Record<number, string>
}

export const DEMO_USER_ID = 1
export const DEMO_EMAIL = 'demo@tuneet.app'

const DB_VERSION = 1
const STORAGE_KEY = 'tuneetDemoDb'

const MINUTE = 60 * 1000
const ago = (minutes: number) => new Date(Date.now() - minutes * MINUTE).toISOString()

const settings = (overrides: Partial<DemoUser['settings']> = {}): DemoUser['settings'] => ({
  locationVisible: true,
  letterReceivable: true,
  platformConnected: false,
  termsAgreed: true,
  privacyAgreed: true,
  locationAgreed: true,
  ...overrides,
})

type UserSeed = Pick<
  DemoUser,
  'id' | 'nickname' | 'profileMusicId' | 'genres' | 'artistIds' | 'musicIds' | 'distanceRange'
> & { profilePicture?: string | null; settings?: Partial<DemoUser['settings']> }

const USER_SEEDS: UserSeed[] = [
  {
    id: 1,
    nickname: '앙앙이',
    profilePicture: null,
    profileMusicId: 'm33',
    genres: ['BALLAD', 'INDIE', 'POP'],
    artistIds: ['a-redoor', 'a-hoppipolla', 'a-yerinbaek', 'a-sungsikyung'],
    musicIds: ['m34', 'm35', 'm36'],
    distanceRange: null,
  },
  {
    id: 2,
    nickname: '기러기러기',
    profileMusicId: 'm13',
    genres: ['INDIE', 'ROCK'],
    artistIds: ['a-blackskirts', 'a-jannabi', 'a-hyukoh', 'a-hanroro'],
    musicIds: ['m13', 'm09', 'm12', 'm35'],
    distanceRange: 'WITHIN_1KM',
  },
  {
    id: 3,
    nickname: '리듬타는고양이',
    profileMusicId: 'm02',
    genres: ['K_POP', 'POP'],
    artistIds: ['a-newjeans', 'a-lesserafim', 'a-aespa'],
    musicIds: ['m02', 'm01', 'm31', 'm05'],
    distanceRange: 'WITHIN_3KM',
  },
  {
    id: 4,
    nickname: '마루콩콩',
    profileMusicId: 'm15',
    genres: ['R_AND_B_SOUL', 'INDIE'],
    artistIds: ['a-yerinbaek', 'a-dean', 'a-crush', 'a-danielcaesar'],
    musicIds: ['m15', 'm18', 'm17', 'm28'],
    distanceRange: 'WITHIN_1KM',
  },
  {
    id: 5,
    nickname: '어른찡',
    profileMusicId: 'm07',
    genres: ['ROCK', 'BALLAD', 'K_POP'],
    artistIds: ['a-day6', 'a-akmu', 'a-iu', 'a-hoppipolla'],
    musicIds: ['m07', 'm08', 'm10', 'm04', 'm36'],
    distanceRange: 'WITHIN_5KM',
  },
  {
    id: 6,
    nickname: '사라킴',
    profileMusicId: 'm14',
    genres: ['INDIE', 'ROCK'],
    artistIds: ['a-silicagel', 'a-hyukoh', 'a-blackskirts', 'a-redoor'],
    musicIds: ['m14', 'm12', 'm13', 'm34'],
    distanceRange: 'WITHIN_3KM',
  },
  {
    id: 7,
    nickname: '칼잇나',
    profileMusicId: 'm28',
    genres: ['JAZZ', 'R_AND_B_SOUL'],
    artistIds: ['a-danielcaesar', 'a-lauv'],
    musicIds: ['m28', 'm26'],
    distanceRange: 'OVER_5KM',
  },
  {
    id: 8,
    nickname: '튜니',
    profileMusicId: 'm05',
    genres: ['K_POP'],
    artistIds: ['a-aespa', 'a-ive', 'a-seventeen', 'a-newjeans'],
    musicIds: ['m05', 'm06', 'm32', 'm01'],
    distanceRange: 'WITHIN_5KM',
  },
  {
    id: 9,
    nickname: '고질라',
    profileMusicId: 'm26',
    genres: ['POP', 'BALLAD'],
    artistIds: ['a-lauv', 'a-sungsikyung', 'a-olivia'],
    musicIds: ['m26', 'm11', 'm22', 'm33'],
    distanceRange: 'WITHIN_1KM',
  },
  {
    id: 10,
    nickname: '불닭쌈',
    profileMusicId: 'm21',
    genres: ['POP', 'EDM_ELECTRONIC'],
    artistIds: ['a-billie', 'a-weeknd', 'a-sabrina'],
    musicIds: ['m21', 'm23', 'm24'],
    distanceRange: 'OVER_5KM',
    settings: { letterReceivable: false },
  },
  {
    id: 11,
    nickname: '토마토마토',
    profileMusicId: 'm29',
    genres: ['J_POP', 'OST', 'POP'],
    artistIds: ['a-yoasobi', 'a-harry', 'a-taylor'],
    musicIds: ['m29', 'm25', 'm20'],
    distanceRange: 'WITHIN_3KM',
  },
]

export const isBotUser = (userId: number) => userId !== DEMO_USER_ID && userId <= USER_SEEDS.length

function seed(): DemoDB {
  const users: DemoUser[] = USER_SEEDS.map(({ settings: overrides, ...user }) => ({
    ...user,
    email: user.id === DEMO_USER_ID ? DEMO_EMAIL : `user${user.id}@tuneet.app`,
    profilePicture: user.profilePicture ?? null,
    settings: settings(overrides),
    createdAt: ago(60 * 24 * 30),
  }))

  const likes: DemoLike[] = [
    { id: 101, userId: 1, musicId: 'm13', source: 'IN_APP', likedAt: ago(60 * 30) },
    { id: 102, userId: 1, musicId: 'm18', source: 'IN_APP', likedAt: ago(60 * 20) },
    { id: 103, userId: 1, musicId: 'm02', source: 'IN_APP', likedAt: ago(60 * 9) },
    { id: 104, userId: 1, musicId: 'm28', source: 'IN_APP', likedAt: ago(60 * 3) },
    { id: 105, userId: 1, musicId: 'm07', source: 'IN_APP', likedAt: ago(40) },
  ]

  const feeds: DemoFeed[] = [
    {
      id: 201,
      userId: 9,
      musicId: 'm11',
      content: '비 오는 날 창가에 앉아서 듣기 좋은 노래. 가사 한 줄 한 줄이 다 좋아요',
      createdAt: ago(60 * 26),
    },
    {
      id: 202,
      userId: 6,
      musicId: 'm14',
      content: '실리카겔 라이브 보고 왔는데 아직도 귀가 웅웅거려요. 무조건 라이브로 들어보세요',
      createdAt: ago(60 * 22),
    },
    {
      id: 203,
      userId: 1,
      musicId: 'm09',
      content: '퇴근길 4호선에서 이 노래 들으면 하루가 조금 덜 힘들어져요',
      createdAt: ago(60 * 19),
    },
    {
      id: 204,
      userId: 8,
      musicId: 'm05',
      content: '슈퍼노바 첫 소절 나오는 순간 텐션 올라가는 거 저만 그런가요',
      createdAt: ago(60 * 14),
    },
    {
      id: 205,
      userId: 4,
      musicId: 'm18',
      content: '밤 산책할 때 꼭 듣는 노래. 딘 목소리는 겨울이랑 너무 잘 어울려요',
      createdAt: ago(60 * 9),
    },
    {
      id: 206,
      userId: 2,
      musicId: 'm13',
      content: '새벽 2시에 듣는 검정치마는 반칙이에요',
      createdAt: ago(60 * 6),
    },
    {
      id: 207,
      userId: 11,
      musicId: 'm29',
      content: '최애의 아이 보고 나서 한 달째 이 노래만 듣는 중',
      createdAt: ago(60 * 4),
    },
    {
      id: 208,
      userId: 1,
      musicId: 'm15',
      content:
        '백예린 Square는 언제 들어도 처음 듣는 것처럼 설레요. 다들 인생곡 하나씩 추천해 주세요!',
      createdAt: ago(60 * 2),
    },
    {
      id: 209,
      userId: 3,
      musicId: 'm02',
      content: '출근 준비할 때 하입보이 틀면 발걸음이 가벼워져요',
      createdAt: ago(50),
    },
    {
      id: 210,
      userId: 7,
      musicId: 'm28',
      content: '주말 아침 커피 내리면서 듣는 Best Part. 이 조합 추천해요',
      createdAt: ago(15),
    },
  ]

  const feedMessages: DemoFeedMessage[] = [
    {
      id: 301,
      feedId: 208,
      senderId: 4,
      musicId: 'm17',
      content: 'Square 좋아하시면 이 노래도 분명 좋아하실 거예요!',
      createdAt: ago(100),
      hiddenBySender: false,
    },
    {
      id: 302,
      feedId: 208,
      senderId: 7,
      musicId: 'm28',
      content: '제 인생곡이에요. 잔잔한데 계속 듣게 돼요',
      createdAt: ago(25),
      hiddenBySender: false,
    },
    {
      id: 303,
      feedId: 206,
      senderId: 1,
      musicId: 'm12',
      content: '새벽 감성엔 혁오도 빠질 수 없죠',
      createdAt: ago(60 * 5),
      hiddenBySender: false,
    },
    {
      id: 304,
      feedId: 203,
      senderId: 5,
      musicId: 'm08',
      content: '퇴근길엔 이 노래도 같이 들어 보세요',
      createdAt: ago(60 * 18),
      hiddenBySender: false,
    },
  ]

  const replies: DemoFeedReply[] = [
    {
      id: 401,
      feedMessageId: 301,
      senderId: 1,
      musicId: 'm26',
      content: '바로 들어봤는데 너무 좋네요! 답례로 이 노래 드려요',
      createdAt: ago(80),
      hiddenBySender: false,
    },
    {
      id: 402,
      feedMessageId: 303,
      senderId: 2,
      musicId: 'm16',
      content: '맞아요 TOMBOY 최고죠. 이 노래도 새벽에 잘 어울려요',
      createdAt: ago(60 * 3),
      hiddenBySender: false,
    },
  ]

  const letters: DemoLetter[] = [
    {
      id: 501,
      senderId: 1,
      receiverId: 3,
      musicId: 'm01',
      content: '프로필 노래 보고 반가워서 편지 보내요! 뉴진스 노래 중에 Ditto 제일 좋아해요',
      isRandom: false,
      parentId: null,
      isRead: true,
      createdAt: ago(60 * 30),
      deletedByReceiver: false,
      deletedBySender: false,
    },
    {
      id: 502,
      senderId: 3,
      receiverId: 1,
      musicId: 'm31',
      content: '편지 고마워요! 저도 Ditto 진짜 좋아해요. 요즘은 이 노래에 빠져 있어요',
      isRandom: false,
      parentId: 501,
      isRead: false,
      createdAt: ago(60 * 7),
      deletedByReceiver: false,
      deletedBySender: false,
    },
    {
      id: 503,
      senderId: 5,
      receiverId: 1,
      musicId: 'm07',
      content: '발라드 좋아하신다고 해서 편지 남겨요. 이 노래 들으면 청춘 영화 한 편 본 기분이에요',
      isRandom: false,
      parentId: null,
      isRead: true,
      createdAt: ago(60 * 28),
      deletedByReceiver: false,
      deletedBySender: false,
    },
    {
      id: 504,
      senderId: 1,
      receiverId: 5,
      musicId: 'm08',
      content: '맞아요! 저는 예뻤어도 정말 좋아해요. 언젠가 같이 콘서트 가고 싶네요',
      isRandom: false,
      parentId: 503,
      isRead: true,
      createdAt: ago(60 * 27),
      deletedByReceiver: false,
      deletedBySender: false,
    },
    {
      id: 505,
      senderId: 1,
      receiverId: 8,
      musicId: 'm16',
      content: '오늘 하루도 수고했어요. 기분 좋아지는 노래 하나 보내요',
      isRandom: true,
      parentId: null,
      isRead: true,
      createdAt: ago(60 * 26),
      deletedByReceiver: false,
      deletedBySender: false,
    },
    {
      id: 506,
      senderId: 2,
      receiverId: 1,
      musicId: 'm13',
      content: '취향이 저랑 정말 비슷하셔서 놀랐어요. 검정치마 좋아하시면 이 노래 꼭 들어보세요!',
      isRandom: false,
      parentId: null,
      isRead: false,
      createdAt: ago(35),
      deletedByReceiver: false,
      deletedBySender: false,
    },
  ]

  const notifications: DemoNotification[] = [
    {
      id: 601,
      userId: 1,
      type: 'FEED_MESSAGE',
      senderId: 5,
      feedId: 203,
      feedMessageId: 304,
      replyId: null,
      letterId: null,
      isRead: true,
      createdAt: ago(60 * 18),
    },
    {
      id: 602,
      userId: 1,
      type: 'FEED_MESSAGE',
      senderId: 4,
      feedId: 208,
      feedMessageId: 301,
      replyId: null,
      letterId: null,
      isRead: true,
      createdAt: ago(100),
    },
    {
      id: 603,
      userId: 1,
      type: 'FEED_MESSAGE_REPLY',
      senderId: 2,
      feedId: 206,
      feedMessageId: 303,
      replyId: 402,
      letterId: null,
      isRead: false,
      createdAt: ago(60 * 3),
    },
    {
      id: 604,
      userId: 1,
      type: 'LETTER',
      senderId: 2,
      feedId: null,
      feedMessageId: null,
      replyId: null,
      letterId: 506,
      isRead: false,
      createdAt: ago(35),
    },
    {
      id: 605,
      userId: 1,
      type: 'FEED_MESSAGE',
      senderId: 7,
      feedId: 208,
      feedMessageId: 302,
      replyId: null,
      letterId: null,
      isRead: false,
      createdAt: ago(25),
    },
  ]

  const rooms: DemoRoom[] = [
    {
      id: 701,
      title: '4호선 출근길 플레이리스트',
      description: '매일 아침 4호선에서 듣는 노래를 함께 모아요',
      picture: null,
      password: null,
      inviteCode: 'LINE4MORNING',
      createdAt: ago(60 * 24 * 10),
    },
    {
      id: 702,
      title: '인디 듣는 사람들',
      description: '숨은 인디 명곡을 나누는 방',
      picture: null,
      password: '1234',
      inviteCode: 'INDIELOVERS',
      createdAt: ago(60 * 24 * 7),
    },
    {
      id: 703,
      title: '주말 재즈 카페',
      description: '주말 아침에 어울리는 재즈와 소울',
      picture: null,
      password: '0000',
      inviteCode: 'JAZZCAFE',
      createdAt: ago(60 * 24 * 5),
    },
  ]

  const roomMembers: DemoRoomMember[] = [
    { roomId: 701, userId: 1, role: 'OWNER', joinedAt: ago(60 * 24 * 10) },
    { roomId: 701, userId: 3, role: 'MEMBER', joinedAt: ago(60 * 24 * 9) },
    { roomId: 701, userId: 5, role: 'MEMBER', joinedAt: ago(60 * 24 * 9) },
    { roomId: 701, userId: 4, role: 'MEMBER', joinedAt: ago(60 * 24 * 8) },
    { roomId: 701, userId: 9, role: 'MEMBER', joinedAt: ago(60 * 24 * 6) },
    { roomId: 702, userId: 6, role: 'OWNER', joinedAt: ago(60 * 24 * 7) },
    { roomId: 702, userId: 1, role: 'MEMBER', joinedAt: ago(60 * 24 * 6) },
    { roomId: 702, userId: 2, role: 'MEMBER', joinedAt: ago(60 * 24 * 6) },
    { roomId: 703, userId: 7, role: 'OWNER', joinedAt: ago(60 * 24 * 5) },
    { roomId: 703, userId: 4, role: 'MEMBER', joinedAt: ago(60 * 24 * 4) },
  ]

  const roomPosts: DemoRoomPost[] = [
    {
      id: 801,
      roomId: 701,
      userId: 5,
      musicId: 'm07',
      content: '월요일 아침엔 역시 데이식스죠',
      createdAt: ago(60 * 30),
    },
    {
      id: 802,
      roomId: 701,
      userId: 3,
      musicId: 'm01',
      content: '사당역 지날 때쯤 딱 후렴 나와요',
      createdAt: ago(60 * 12),
    },
    {
      id: 803,
      roomId: 701,
      userId: 1,
      musicId: 'm26',
      content: '비 오는 날 출근길엔 이 노래 추천해요',
      createdAt: ago(60 * 5),
    },
    {
      id: 804,
      roomId: 701,
      userId: 4,
      musicId: 'm15',
      content: '오늘 아침은 조금 느긋하게',
      createdAt: ago(45),
    },
    {
      id: 805,
      roomId: 702,
      userId: 6,
      musicId: 'm14',
      content: '이번 주 추천곡입니다',
      createdAt: ago(60 * 20),
    },
    {
      id: 806,
      roomId: 702,
      userId: 2,
      musicId: 'm13',
      content: '검정치마 신곡 언제 나오나요',
      createdAt: ago(60 * 8),
    },
    {
      id: 807,
      roomId: 703,
      userId: 7,
      musicId: 'm28',
      content: '오늘의 모닝 커피 BGM',
      createdAt: ago(60 * 3),
    },
  ]

  const playlistSeed: [number, number, string][] = [
    [701, 1, 'm09'],
    [701, 5, 'm07'],
    [701, 3, 'm01'],
    [701, 4, 'm15'],
    [701, 9, 'm26'],
    [701, 1, 'm19'],
    [702, 6, 'm14'],
    [702, 2, 'm13'],
    [702, 1, 'm12'],
    [703, 7, 'm28'],
    [703, 4, 'm18'],
  ]
  const playlists: DemoPlaylistItem[] = playlistSeed.map(([roomId, userId, musicId], index) => ({
    id: 901 + index,
    roomId,
    userId,
    musicId,
    position: playlistSeed.slice(0, index).filter(([id]) => id === roomId).length,
  }))

  return {
    version: DB_VERSION,
    seq: 1000,
    users,
    blocks: [],
    likes,
    feeds,
    feedMessages,
    replies,
    notifications,
    letters,
    rooms,
    roomMembers,
    roomPosts,
    playlists,
    recommendedAt: { 1: ago(60 * 2) },
  }
}

function load(): DemoDB {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as DemoDB
      if (parsed.version === DB_VERSION) return parsed
    }
  } catch {}
  return seed()
}

export let db = load()

export function persist() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {}
}

export function resetDb() {
  db = seed()
  persist()
}

export const nextId = () => ++db.seq

export const now = () => new Date().toISOString()
