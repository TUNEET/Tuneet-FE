import { COVERS } from './covers'

export type CatalogMusic = {
  id: string
  title: string
  artistIds: string[]
  /** 앨범·길이·발매 연도는 확인한 곡만 넣는다 */
  album?: string
  genre: string
  durationMs?: number
  releaseYear?: number
  aliases?: string[]
}

export type CatalogArtist = {
  id: string
  name: string
  aliases: string[]
}

export const ARTISTS: CatalogArtist[] = [
  { id: 'a-newjeans', name: 'NewJeans', aliases: ['뉴진스'] },
  { id: 'a-iu', name: '아이유', aliases: ['IU'] },
  { id: 'a-aespa', name: 'aespa', aliases: ['에스파'] },
  { id: 'a-ive', name: 'IVE', aliases: ['아이브'] },
  { id: 'a-day6', name: 'DAY6', aliases: ['데이식스'] },
  { id: 'a-jannabi', name: '잔나비', aliases: ['JANNABI'] },
  { id: 'a-akmu', name: 'AKMU', aliases: ['악뮤', '악동뮤지션'] },
  { id: 'a-sungsikyung', name: '성시경', aliases: ['Sung Si Kyung'] },
  { id: 'a-hyukoh', name: '혁오', aliases: ['HYUKOH'] },
  { id: 'a-blackskirts', name: '검정치마', aliases: ['The Black Skirts'] },
  { id: 'a-silicagel', name: '실리카겔', aliases: ['Silica Gel'] },
  { id: 'a-yerinbaek', name: '백예린', aliases: ['Yerin Baek'] },
  { id: 'a-bol4', name: '볼빨간사춘기', aliases: ['BOL4', '볼사'] },
  { id: 'a-crush', name: 'Crush', aliases: ['크러쉬'] },
  { id: 'a-dean', name: 'DEAN', aliases: ['딘'] },
  { id: 'a-rose', name: 'ROSÉ', aliases: ['로제', 'Rose', 'BLACKPINK', '블랙핑크'] },
  { id: 'a-brunomars', name: 'Bruno Mars', aliases: ['브루노 마스'] },
  { id: 'a-taylor', name: 'Taylor Swift', aliases: ['테일러 스위프트'] },
  { id: 'a-billie', name: 'Billie Eilish', aliases: ['빌리 아일리시'] },
  { id: 'a-olivia', name: 'Olivia Rodrigo', aliases: ['올리비아 로드리고'] },
  { id: 'a-weeknd', name: 'The Weeknd', aliases: ['위켄드'] },
  { id: 'a-sabrina', name: 'Sabrina Carpenter', aliases: ['사브리나 카펜터'] },
  { id: 'a-harry', name: 'Harry Styles', aliases: ['해리 스타일스'] },
  { id: 'a-lauv', name: 'Lauv', aliases: ['라우브'] },
  { id: 'a-coldplay', name: 'Coldplay', aliases: ['콜드플레이'] },
  { id: 'a-danielcaesar', name: 'Daniel Caesar', aliases: ['다니엘 시저'] },
  { id: 'a-yoasobi', name: 'YOASOBI', aliases: ['요아소비'] },
  { id: 'a-kendrick', name: 'Kendrick Lamar', aliases: ['켄드릭 라마'] },
  { id: 'a-lesserafim', name: 'LE SSERAFIM', aliases: ['르세라핌'] },
  { id: 'a-seventeen', name: 'SEVENTEEN', aliases: ['세븐틴'] },
  { id: 'a-redoor', name: '리도어', aliases: ['Redoor'] },
  { id: 'a-hanroro', name: '한로로', aliases: ['HANRORO'] },
  { id: 'a-hoppipolla', name: '호피폴라', aliases: ['Hoppipolla', 'Hoppípolla'] },
]

export const MUSICS: CatalogMusic[] = [
  {
    id: 'm01',
    title: 'Ditto',
    artistIds: ['a-newjeans'],
    album: 'OMG',
    genre: 'K_POP',
    durationMs: 185000,
    releaseYear: 2022,
    aliases: ['디토'],
  },
  {
    id: 'm02',
    title: 'Hype Boy',
    artistIds: ['a-newjeans'],
    album: 'NewJeans 1st EP',
    genre: 'K_POP',
    durationMs: 179000,
    releaseYear: 2022,
    aliases: ['하입보이'],
  },
  {
    id: 'm03',
    title: 'Love wins all',
    artistIds: ['a-iu'],
    album: 'Love wins all',
    genre: 'BALLAD',
    durationMs: 271000,
    releaseYear: 2024,
    aliases: ['러브윈즈올'],
  },
  {
    id: 'm04',
    title: '밤편지',
    artistIds: ['a-iu'],
    album: 'Palette',
    genre: 'BALLAD',
    durationMs: 253000,
    releaseYear: 2017,
    aliases: ['Through the Night'],
  },
  {
    id: 'm05',
    title: 'Supernova',
    artistIds: ['a-aespa'],
    album: 'Armageddon',
    genre: 'K_POP',
    durationMs: 178000,
    releaseYear: 2024,
    aliases: ['슈퍼노바'],
  },
  {
    id: 'm06',
    title: 'LOVE DIVE',
    artistIds: ['a-ive'],
    album: 'LOVE DIVE',
    genre: 'K_POP',
    durationMs: 177000,
    releaseYear: 2022,
    aliases: ['러브다이브'],
  },
  {
    id: 'm07',
    title: '한 페이지가 될 수 있게',
    artistIds: ['a-day6'],
    album: 'The Book of Us : Gravity',
    genre: 'ROCK',
    durationMs: 207000,
    releaseYear: 2019,
    aliases: ['Time of Our Life', '한페이지'],
  },
  {
    id: 'm08',
    title: '예뻤어',
    artistIds: ['a-day6'],
    album: 'Every DAY6 February',
    genre: 'ROCK',
    durationMs: 269000,
    releaseYear: 2017,
    aliases: ['You Were Beautiful'],
  },
  {
    id: 'm09',
    title: '주저하는 연인들을 위해',
    artistIds: ['a-jannabi'],
    album: '전설',
    genre: 'INDIE',
    durationMs: 274000,
    releaseYear: 2019,
    aliases: ['For Lovers Who Hesitate'],
  },
  {
    id: 'm10',
    title: '어떻게 이별까지 사랑하겠어, 널 사랑하는 거지',
    artistIds: ['a-akmu'],
    album: '항해',
    genre: 'BALLAD',
    durationMs: 289000,
    releaseYear: 2019,
    aliases: ['How can I love the heartbreak', '어이별'],
  },
  {
    id: 'm11',
    title: '너의 모든 순간',
    artistIds: ['a-sungsikyung'],
    album: '별에서 온 그대 OST',
    genre: 'OST',
    durationMs: 271000,
    releaseYear: 2014,
    aliases: ['Every Moment of You'],
  },
  {
    id: 'm12',
    title: 'TOMBOY',
    artistIds: ['a-hyukoh'],
    album: '23',
    genre: 'INDIE',
    durationMs: 263000,
    releaseYear: 2017,
    aliases: ['톰보이'],
  },
  {
    id: 'm13',
    title: 'EVERYTHING',
    artistIds: ['a-blackskirts'],
    album: 'TEAM BABY',
    genre: 'INDIE',
    durationMs: 245000,
    releaseYear: 2017,
    aliases: ['에브리씽'],
  },
  {
    id: 'm14',
    title: 'NO PAIN',
    artistIds: ['a-silicagel'],
    album: 'NO PAIN',
    genre: 'ROCK',
    durationMs: 263000,
    releaseYear: 2022,
    aliases: ['노페인'],
  },
  {
    id: 'm15',
    title: 'Square (2017)',
    artistIds: ['a-yerinbaek'],
    album: 'Our love is great',
    genre: 'R_AND_B_SOUL',
    durationMs: 248000,
    releaseYear: 2019,
    aliases: ['스퀘어'],
  },
  {
    id: 'm16',
    title: '우주를 줄게',
    artistIds: ['a-bol4'],
    album: 'Full Album RED PLANET',
    genre: 'INDIE',
    durationMs: 284000,
    releaseYear: 2016,
    aliases: ['Galaxy'],
  },
  {
    id: 'm17',
    title: '잊어버리지마 (Feat. 태연)',
    artistIds: ['a-crush'],
    album: '잊어버리지마',
    genre: 'R_AND_B_SOUL',
    durationMs: 220000,
    releaseYear: 2016,
    aliases: ["Don't Forget"],
  },
  {
    id: 'm18',
    title: 'instagram',
    artistIds: ['a-dean'],
    album: 'instagram',
    genre: 'R_AND_B_SOUL',
    durationMs: 238000,
    releaseYear: 2017,
    aliases: ['인스타그램'],
  },
  {
    id: 'm19',
    title: 'APT.',
    artistIds: ['a-rose', 'a-brunomars'],
    album: 'rosie',
    genre: 'POP',
    durationMs: 170000,
    releaseYear: 2024,
    aliases: ['아파트'],
  },
  {
    id: 'm20',
    title: 'Cruel Summer',
    artistIds: ['a-taylor'],
    album: 'Lover',
    genre: 'POP',
    durationMs: 178000,
    releaseYear: 2019,
  },
  {
    id: 'm21',
    title: 'BIRDS OF A FEATHER',
    artistIds: ['a-billie'],
    album: 'HIT ME HARD AND SOFT',
    genre: 'POP',
    durationMs: 210000,
    releaseYear: 2024,
  },
  {
    id: 'm22',
    title: 'drivers license',
    artistIds: ['a-olivia'],
    album: 'SOUR',
    genre: 'POP',
    durationMs: 242000,
    releaseYear: 2021,
  },
  {
    id: 'm23',
    title: 'Blinding Lights',
    artistIds: ['a-weeknd'],
    album: 'After Hours',
    genre: 'EDM_ELECTRONIC',
    durationMs: 200000,
    releaseYear: 2019,
  },
  {
    id: 'm24',
    title: 'Espresso',
    artistIds: ['a-sabrina'],
    album: "Short n' Sweet",
    genre: 'POP',
    durationMs: 175000,
    releaseYear: 2024,
    aliases: ['에스프레소'],
  },
  {
    id: 'm25',
    title: 'As It Was',
    artistIds: ['a-harry'],
    album: "Harry's House",
    genre: 'POP',
    durationMs: 167000,
    releaseYear: 2022,
  },
  {
    id: 'm26',
    title: 'Paris in the Rain',
    artistIds: ['a-lauv'],
    album: 'I met you when I was 18.',
    genre: 'POP',
    durationMs: 204000,
    releaseYear: 2017,
  },
  {
    id: 'm27',
    title: 'Viva La Vida',
    artistIds: ['a-coldplay'],
    album: 'Viva La Vida or Death and All His Friends',
    genre: 'ROCK',
    durationMs: 242000,
    releaseYear: 2008,
  },
  {
    id: 'm28',
    title: 'Best Part (feat. H.E.R.)',
    artistIds: ['a-danielcaesar'],
    album: 'Freudian',
    genre: 'R_AND_B_SOUL',
    durationMs: 209000,
    releaseYear: 2017,
  },
  {
    id: 'm29',
    title: 'アイドル',
    artistIds: ['a-yoasobi'],
    album: 'アイドル',
    genre: 'J_POP',
    durationMs: 213000,
    releaseYear: 2023,
    aliases: ['Idol', '아이돌'],
  },
  {
    id: 'm30',
    title: 'Not Like Us',
    artistIds: ['a-kendrick'],
    album: 'Not Like Us',
    genre: 'HIP_HOP',
    durationMs: 274000,
    releaseYear: 2024,
  },
  {
    id: 'm31',
    title: 'EASY',
    artistIds: ['a-lesserafim'],
    album: 'EASY',
    genre: 'K_POP',
    durationMs: 162000,
    releaseYear: 2024,
    aliases: ['이지'],
  },
  {
    id: 'm32',
    title: '음악의 신',
    artistIds: ['a-seventeen'],
    album: 'SEVENTEENTH HEAVEN',
    genre: 'K_POP',
    durationMs: 190000,
    releaseYear: 2023,
    aliases: ['God of Music'],
  },
  {
    id: 'm33',
    title: '내가 너의 곁에 잠시 살았다는 걸',
    artistIds: ['a-sungsikyung'],
    album: '처음처럼',
    genre: 'BALLAD',
    durationMs: 273773,
    releaseYear: 2000,
    aliases: ['내너곁'],
  },
  {
    id: 'm34',
    title: '내 방안은 푸른 바다',
    artistIds: ['a-redoor'],
    album: 'My blue wavy room',
    genre: 'INDIE',
    durationMs: 336000,
    releaseYear: 2021,
    aliases: ['My blue wavy room'],
  },
  {
    id: 'm35',
    title: '0+0',
    artistIds: ['a-hanroro'],
    album: 'JAMONG SALGU CLUB',
    genre: 'INDIE',
    durationMs: 192000,
    releaseYear: 2025,
    aliases: ['영더하기영', '영 더하기 영'],
  },
  {
    id: 'm36',
    title: 'Unnatural',
    artistIds: ['a-hoppipolla'],
    album: 'And Then There Was Us',
    genre: 'BALLAD',
    durationMs: 234773,
    releaseYear: 2021,
    aliases: ['언내추럴'],
  },
]

const musicById = new Map(MUSICS.map((music) => [music.id, music]))
const artistById = new Map(ARTISTS.map((artist) => [artist.id, artist]))

export const findMusic = (id: string) => musicById.get(id)
export const findArtist = (id: string) => artistById.get(id)

export const getCover = (musicId: string) => COVERS[musicId] ?? null

export const getArtistName = (music: CatalogMusic) =>
  music.artistIds.map((id) => artistById.get(id)?.name ?? '').join(', ')

export const getArtistMusics = (artistId: string) =>
  MUSICS.filter((music) => music.artistIds.includes(artistId))

export const getArtistImage = (artistId: string) => {
  const [first] = getArtistMusics(artistId)
  return first ? getCover(first.id) : null
}

const normalize = (text: string) => text.toLowerCase().replace(/[\s.,'’()-]/g, '')

const matches = (query: string, ...texts: string[]) => {
  const q = normalize(query)
  return q.length > 0 && texts.some((text) => normalize(text).includes(q))
}

export function searchCatalogMusics(query: string) {
  return MUSICS.filter((music) => {
    const artists = music.artistIds.flatMap((id) => {
      const artist = artistById.get(id)
      return artist ? [artist.name, ...artist.aliases] : []
    })
    return matches(query, music.title, ...(music.aliases ?? []), ...artists)
  })
}

export function searchCatalogArtists(query: string) {
  return ARTISTS.filter((artist) => matches(query, artist.name, ...artist.aliases))
}
