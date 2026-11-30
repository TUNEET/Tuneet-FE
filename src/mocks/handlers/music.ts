import { http } from 'msw'
import { DEFAULT_GENRES } from '@/constants/genres'
import {
  findArtist,
  getArtistImage,
  getArtistMusics,
  getArtistName,
  getCover,
  searchCatalogArtists,
  searchCatalogMusics,
} from '../data/catalog'
import { db, nextId, now } from '../db'
import { api, getMe, ok, paginateByCursor, requireMusic, toMusic } from '../utils'

function paginateByPage<T>(items: T[], url: URL, defaultSize = 5) {
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
  const size = Number(url.searchParams.get('size')) || defaultSize
  const totalPages = Math.max(1, Math.ceil(items.length / size))
  return {
    items: items.slice((page - 1) * size, page * size),
    page,
    size,
    hasNext: page < totalPages,
    totalPages,
  }
}

const YOUTUBE_MUSIC_LIKES = ['m19', 'm21', 'm23', 'm25', 'm03', 'm06']

export const musicHandlers = [
  http.get(api('/genres'), () => ok(DEFAULT_GENRES)),

  http.get(api('/musics'), ({ request }) => {
    const url = new URL(request.url)
    const results = searchCatalogMusics(url.searchParams.get('q') ?? '').map((music) => ({
      id: music.id,
      title: music.title,
      artist: getArtistName(music),
      artists: music.artistIds.map((id) => ({ id, name: findArtist(id)?.name ?? '' })),
      album: music.album,
      durationMs: music.durationMs,
      releaseYear: music.releaseYear,
      coverUrl: getCover(music.id),
    }))
    return ok(paginateByPage(results, url))
  }),

  http.get(api('/artists'), ({ request }) => {
    const url = new URL(request.url)
    const results = searchCatalogArtists(url.searchParams.get('q') ?? '').map((artist) => ({
      id: artist.id,
      name: artist.name,
      disambiguation: null,
      songCount: getArtistMusics(artist.id).length,
      artistImage: getArtistImage(artist.id),
    }))
    return ok(paginateByPage(results, url))
  }),

  http.get(api('/users/me/likes/musics'), ({ request }) => {
    const me = getMe(request)
    const likes = db.likes
      .filter(({ userId }) => userId === me.id)
      .sort((a, b) => b.likedAt.localeCompare(a.likedAt) || b.id - a.id)
    const { items, hasNext } = paginateByCursor(likes, ({ id }) => id, new URL(request.url))
    return ok({
      musics: items.map(({ id, musicId, source, likedAt }) => ({
        likeId: id,
        music: toMusic(musicId, me.id),
        source,
        likedAt,
      })),
      hasNext,
    })
  }),

  http.put(api('/users/me/likes/musics/:musicId'), ({ request, params }) => {
    const me = getMe(request)
    const musicId = requireMusic(String(params.musicId)).id
    if (!db.likes.some((like) => like.userId === me.id && like.musicId === musicId)) {
      db.likes.push({ id: nextId(), userId: me.id, musicId, source: 'IN_APP', likedAt: now() })
    }
    return ok(null)
  }),

  http.delete(api('/users/me/likes/musics/:musicId'), ({ request, params }) => {
    const me = getMe(request)
    db.likes = db.likes.filter(
      (like) => !(like.userId === me.id && like.musicId === String(params.musicId)),
    )
    return ok(null)
  }),

  http.get(api('/users/me/platforms/youtube-music/authorize-url'), () =>
    ok({ url: `${window.location.origin}/oauth/youtube-music?code=demo&state=demo` }),
  ),

  http.post(api('/users/me/platforms/youtube-music'), ({ request }) => {
    getMe(request).settings.platformConnected = true
    return ok(null)
  }),

  http.post(api('/users/me/platforms/youtube-music/sync'), ({ request }) => {
    const me = getMe(request)
    const added = YOUTUBE_MUSIC_LIKES.filter(
      (musicId) => !db.likes.some((like) => like.userId === me.id && like.musicId === musicId),
    )
    added.forEach((musicId) =>
      db.likes.push({
        id: nextId(),
        userId: me.id,
        musicId,
        source: 'YOUTUBE_MUSIC',
        likedAt: now(),
      }),
    )
    const artistCandidates = ['a-rose', 'a-billie', 'a-weeknd', 'a-harry', 'a-iu', 'a-ive'].map(
      (artistId) => ({
        artistId,
        name: findArtist(artistId)?.name ?? '',
        likedSongs: getArtistMusics(artistId).filter((music) =>
          YOUTUBE_MUSIC_LIKES.includes(music.id),
        ).length,
      }),
    )
    return ok({
      likedMusicCount: YOUTUBE_MUSIC_LIKES.length,
      skippedVideoCount: 2,
      artistCandidates,
    })
  }),

  http.delete(api('/users/me/platforms/youtube-music'), ({ request }) => {
    getMe(request).settings.platformConnected = false
    return ok(null)
  }),
]
