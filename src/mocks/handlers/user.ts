import { http } from 'msw'
import type { LoginRequest, SignUpRequest } from '@/types/auth'
import { DEMO_USER_ID, db, nextId, now, resetDb } from '../db'
import type { DemoUser } from '../db'
import {
  api,
  createTokens,
  DemoApiError,
  fail,
  findUser,
  getCommonTaste,
  getMe,
  getSimilarity,
  notFound,
  ok,
  readJson,
  requireMusic,
  toArtist,
  toGenre,
  toProfileMusic,
  userIdFromRefreshToken,
  visibleDistance,
} from '../utils'

const normalizeEmail = (email = '') => email.trim().toLowerCase()

const toMyProfile = (user: DemoUser) => ({
  userId: user.id,
  nickname: user.nickname,
  profilePicture: user.profilePicture,
  profileMusic: toProfileMusic(user.profileMusicId),
  genres: user.genres.map(toGenre),
  favoriteArtists: user.artistIds.map(toArtist),
})

const isNicknameTaken = (nickname: string, exceptUserId: number) =>
  db.users.some((user) => user.id !== exceptUserId && user.nickname === nickname.trim())

export const userHandlers = [
  http.post(api('/auth/login'), async ({ request }) => {
    const { email } = await readJson<LoginRequest>(request)
    const user = db.users.find((item) => item.email === normalizeEmail(email))
    return ok(createTokens(user?.id ?? DEMO_USER_ID))
  }),

  http.post(api('/auth/reissue'), async ({ request }) => {
    const { refreshToken } = await readJson<{ refreshToken: string }>(request)
    const userId = userIdFromRefreshToken(refreshToken ?? '')
    if (!findUser(userId)) return fail(401, 'A4012', '다시 로그인해 주세요')
    return ok(createTokens(userId))
  }),

  http.delete(api('/auth/logout'), () => ok(null)),

  http.get(api('/users/email/availability'), ({ request }) => {
    const email = normalizeEmail(new URL(request.url).searchParams.get('email') ?? '')
    return ok({ available: !db.users.some((user) => user.email === email) })
  }),

  http.get(api('/users/nickname/availability'), ({ request }) => {
    const nickname = new URL(request.url).searchParams.get('nickname') ?? ''
    const meId = (() => {
      try {
        return getMe(request).id
      } catch {
        return 0
      }
    })()
    return ok({ available: !isNicknameTaken(nickname, meId) })
  }),

  http.post(api('/users'), async ({ request }) => {
    const body = await readJson<SignUpRequest>(request)
    const email = normalizeEmail(body.email)
    if (body.password !== body.passwordConfirm) {
      return fail(400, 'U4004', '비밀번호가 일치하지 않아요')
    }
    if (db.users.some((user) => user.email === email)) {
      return fail(409, 'U4001', '이미 가입된 이메일이에요')
    }
    const user: DemoUser = {
      id: nextId(),
      email,
      nickname: null,
      profilePicture: null,
      profileMusicId: null,
      genres: [],
      artistIds: [],
      musicIds: [],
      distanceRange: 'WITHIN_3KM',
      settings: {
        locationVisible: true,
        letterReceivable: true,
        platformConnected: false,
        termsAgreed: body.termsAgreed,
        privacyAgreed: body.privacyAgreed,
        locationAgreed: body.locationAgreed ?? false,
      },
      createdAt: now(),
    }
    db.users.push(user)
    return ok({ userId: user.id, email: user.email, createdAt: user.createdAt }, 201)
  }),

  http.get(api('/users'), ({ request }) => ok(toMyProfile(getMe(request)))),

  http.delete(api('/users'), () => {
    resetDb()
    return ok(null)
  }),

  http.patch(api('/users/me'), async ({ request }) => {
    const me = getMe(request)
    const { nickname, profilePicture } = await readJson<{
      nickname: string
      profilePicture?: string
    }>(request)
    if (nickname && isNicknameTaken(nickname, me.id)) {
      return fail(409, 'U4005', '이미 사용 중인 닉네임이에요')
    }
    if (nickname) me.nickname = nickname.trim()
    if (profilePicture !== undefined) me.profilePicture = profilePicture || null
    return ok({
      userId: me.id,
      nickname: me.nickname,
      profilePicture: me.profilePicture,
      modifiedAt: now(),
    })
  }),

  http.put(api('/users/me/genres'), async ({ request }) => {
    const me = getMe(request)
    const { genres = [] } = await readJson<{ genres: string[] }>(request)
    me.genres = genres
    return ok(null)
  }),

  http.put(api('/users/me/artists'), async ({ request }) => {
    const me = getMe(request)
    const { artistIds = [] } = await readJson<{ artistIds: string[] }>(request)
    me.artistIds = artistIds
    return ok(null)
  }),

  http.put(api('/users/me/musics'), async ({ request }) => {
    const me = getMe(request)
    const { musicIds = [] } = await readJson<{ musicIds: string[] }>(request)
    me.musicIds = musicIds
    if (!me.profileMusicId && musicIds[0]) me.profileMusicId = musicIds[0]
    return ok(null)
  }),

  http.put(api('/users/me/profile-music'), async ({ request }) => {
    const me = getMe(request)
    const { musicId } = await readJson<{ musicId: string }>(request)
    me.profileMusicId = requireMusic(musicId).id
    return ok(null)
  }),

  http.get(api('/users/me/settings'), ({ request }) => ok(getMe(request).settings)),

  http.patch(api('/users/me/settings'), async ({ request }) => {
    const me = getMe(request)
    const body = await readJson<Partial<DemoUser['settings']>>(request)
    me.settings = {
      ...me.settings,
      locationVisible: body.locationVisible ?? me.settings.locationVisible,
      letterReceivable: body.letterReceivable ?? me.settings.letterReceivable,
      locationAgreed: body.locationAgreed ?? me.settings.locationAgreed,
    }
    return ok(me.settings)
  }),

  http.get(api('/users/me/blocks'), ({ request }) => {
    const me = getMe(request)
    const blockedUsers = db.blocks
      .filter(({ userId }) => userId === me.id)
      .sort((a, b) => b.blockedAt.localeCompare(a.blockedAt))
      .map(({ targetId, blockedAt }) => {
        const target = findUser(targetId)
        return {
          userId: targetId,
          nickname: target?.nickname ?? '알 수 없음',
          profilePicture: target?.profilePicture ?? null,
          blockedAt,
        }
      })
    return ok({ blockedUsers })
  }),

  http.post(api('/users/me/blocks/:userId'), ({ request, params }) => {
    const me = getMe(request)
    const targetId = Number(params.userId)
    if (targetId === me.id) return fail(400, 'U4011', '나 자신은 차단할 수 없어요')
    if (!findUser(targetId)) return notFound('U4002', '탈퇴했거나 없는 사용자예요')
    if (!db.blocks.some((block) => block.userId === me.id && block.targetId === targetId)) {
      db.blocks.push({ userId: me.id, targetId, blockedAt: now() })
    }
    return ok(null)
  }),

  http.delete(api('/users/me/blocks/:userId'), ({ request, params }) => {
    const me = getMe(request)
    const targetId = Number(params.userId)
    db.blocks = db.blocks.filter(
      (block) => !(block.userId === me.id && block.targetId === targetId),
    )
    return ok(null)
  }),

  http.get(api('/users/:userId'), ({ request, params }) => {
    const me = getMe(request)
    const user = findUser(Number(params.userId))
    if (!user || !user.nickname) throw new DemoApiError(404, 'U4002', '탈퇴했거나 없는 사용자예요')
    const common = getCommonTaste(me, user)
    return ok({
      userId: user.id,
      nickname: user.nickname,
      profilePicture: user.profilePicture,
      profileMusic: toProfileMusic(user.profileMusicId),
      genres: user.genres.map(toGenre),
      favoriteArtists: user.artistIds.map(toArtist),
      similarity: user.id === me.id ? null : getSimilarity(me, user),
      distanceRange: user.id === me.id ? null : visibleDistance(user),
      letterReceivable: user.settings.letterReceivable,
      isBlocked: db.blocks.some((block) => block.userId === me.id && block.targetId === user.id),
      common: {
        artists: common.artistIds.map(toArtist),
        music: toProfileMusic(common.musicId),
        genres: common.genres.map(toGenre),
      },
    })
  }),
]
