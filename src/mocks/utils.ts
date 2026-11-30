import { HttpResponse } from 'msw'
import { DEFAULT_GENRES } from '@/constants/genres'
import type { DistanceRange } from '@/types/user'
import { findArtist, findMusic, getArtistImage, getArtistName, getCover } from './data/catalog'
import { db } from './db'
import type { DemoUser } from './db'

export const api = (path: string) => `*/api/v1${path}`

export const ok = <T>(data: T, status = 200) =>
  HttpResponse.json(
    { success: true, code: 'COMMON200', message: '요청에 성공했어요', data },
    { status },
  )

export const fail = (status: number, code: string, message: string) =>
  HttpResponse.json({ success: false, code, message, data: null }, { status })

export const notFound = (code: string, message: string) => fail(404, code, message)

export class DemoApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export const readJson = async <T>(request: Request) => {
  try {
    return (await request.json()) as T
  } catch {
    return {} as T
  }
}

const TOKEN_PREFIX = 'demo-access-'

export const createTokens = (userId: number) => ({
  accessToken: `${TOKEN_PREFIX}${userId}`,
  refreshToken: `demo-refresh-${userId}`,
})

export const userIdFromRefreshToken = (refreshToken: string) =>
  Number(refreshToken.replace('demo-refresh-', ''))

export function getMe(request: Request) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '') ?? ''
  const userId = Number(token.replace(TOKEN_PREFIX, ''))
  const me = db.users.find((user) => user.id === userId)
  if (!me) throw new DemoApiError(401, 'A4011', '로그인이 필요해요')
  return me
}

export const findUser = (userId: number) => db.users.find((user) => user.id === userId)

export const nicknameOf = (userId: number) => findUser(userId)?.nickname ?? '알 수 없음'

export const isBlockedBetween = (a: number, b: number) =>
  db.blocks.some(
    ({ userId, targetId }) => (userId === a && targetId === b) || (userId === b && targetId === a),
  )

export const isLiked = (userId: number, musicId: string) =>
  db.likes.some((like) => like.userId === userId && like.musicId === musicId)

export function requireMusic(musicId: string | undefined) {
  const music = musicId ? findMusic(musicId) : undefined
  if (!music) throw new DemoApiError(404, 'M4001', '노래를 찾을 수 없어요')
  return music
}

export function toMusic(musicId: string, viewerId: number) {
  const music = findMusic(musicId)
  return {
    musicId,
    title: music?.title ?? '',
    artist: music ? getArtistName(music) : '',
    musicPicture: getCover(musicId),
    liked: isLiked(viewerId, musicId),
  }
}

export function toProfileMusic(musicId: string | null) {
  if (!musicId) return null
  const music = findMusic(musicId)
  if (!music) return null
  return {
    musicId,
    title: music.title,
    artist: getArtistName(music),
    musicPicture: getCover(musicId),
  }
}

export const toGenre = (genreName: string) =>
  DEFAULT_GENRES.find((genre) => genre.genreName === genreName) ?? {
    genreId: 0,
    genreName,
    displayName: genreName,
  }

export const toArtist = (artistId: string) => ({
  artistId,
  name: findArtist(artistId)?.name ?? '',
  artistImage: getArtistImage(artistId),
})

const tasteMusicIds = (user: DemoUser) =>
  user.profileMusicId ? [user.profileMusicId, ...user.musicIds] : user.musicIds

export function getCommonTaste(me: DemoUser, other: DemoUser) {
  const otherMusics = new Set(tasteMusicIds(other))
  return {
    artistIds: me.artistIds.filter((id) => other.artistIds.includes(id)),
    musicId: tasteMusicIds(me).find((id) => otherMusics.has(id)) ?? null,
    genres: me.genres.filter((genre) => other.genres.includes(genre)),
  }
}

export function getSimilarity(me: DemoUser, other: DemoUser) {
  const { artistIds, musicId, genres } = getCommonTaste(me, other)
  const score =
    32 + artistIds.length * 14 + genres.length * 9 + (musicId ? 18 : 0) + ((other.id * 7) % 9)
  return Math.min(97, score)
}

export function getTasteReason(me: DemoUser, other: DemoUser) {
  const { artistIds, musicId, genres } = getCommonTaste(me, other)
  if (musicId) {
    return {
      type: 'MUSIC' as const,
      name: findMusic(musicId)?.title ?? '',
      imageUrl: getCover(musicId),
    }
  }
  if (artistIds[0]) {
    return {
      type: 'ARTIST' as const,
      name: findArtist(artistIds[0])?.name ?? '',
      imageUrl: getArtistImage(artistIds[0]),
    }
  }
  if (genres[0])
    return { type: 'GENRE' as const, name: toGenre(genres[0]).displayName, imageUrl: null }
  return null
}

export const visibleDistance = (user: DemoUser): DistanceRange | null =>
  user.settings.locationVisible ? user.distanceRange : null

type Page<T> = { items: T[]; hasNext: boolean }

export function paginateByCursor<T>(
  items: T[],
  getId: (item: T) => number,
  url: URL,
  defaultSize = 20,
): Page<T> {
  const cursor = Number(url.searchParams.get('cursor')) || null
  const size = Number(url.searchParams.get('size')) || defaultSize
  const cursorIndex = cursor === null ? -1 : items.findIndex((item) => getId(item) === cursor)
  const start = cursor === null ? 0 : cursorIndex + 1
  if (cursor !== null && cursorIndex === -1) return { items: [], hasNext: false }
  const page = items.slice(start, start + size)
  return { items: page, hasNext: start + size < items.length }
}

export const newestFirst = <T extends { createdAt: string; id: number }>(a: T, b: T) =>
  b.createdAt.localeCompare(a.createdAt) || b.id - a.id
