import { http } from 'msw'
import { db, now } from '../db'
import type { DemoUser } from '../db'
import {
  api,
  fail,
  getMe,
  getSimilarity,
  getTasteReason,
  isBlockedBetween,
  ok,
  visibleDistance,
} from '../utils'

const RECOMMENDATION_COUNT = 8
const IMAGE_MAX_SIZE = 480

function toRecommendations(me: DemoUser) {
  const users = db.users
    .filter((user) => user.id !== me.id && user.nickname && !isBlockedBetween(me.id, user.id))
    .map((user) => ({ user, similarity: getSimilarity(me, user) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, RECOMMENDATION_COUNT)
    .map(({ user, similarity }) => ({
      userId: user.id,
      nickname: user.nickname ?? '',
      profilePicture: user.profilePicture,
      matchPercent: similarity,
      distanceRange: visibleDistance(user),
      reason: getTasteReason(me, user),
      letterReceivable: user.settings.letterReceivable,
    }))
  return { recommendedAt: db.recommendedAt[me.id] ?? now(), users }
}

async function toImageUrl(file: File) {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, IMAGE_MAX_SIZE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    return canvas.toDataURL('image/jpeg', 0.85)
  } catch {
    return URL.createObjectURL(file)
  }
}

export const etcHandlers = [
  http.get(api('/users/me/recommendations'), ({ request }) =>
    ok(toRecommendations(getMe(request))),
  ),

  http.post(api('/users/me/recommendations'), ({ request }) => {
    const me = getMe(request)
    if (!me.settings.locationAgreed) {
      return fail(400, 'U4007', '위치 정보 이용에 동의해야 추천받을 수 있어요')
    }
    if (!me.settings.locationVisible) {
      return fail(400, 'U4013', '내 위치를 공개해야 추천받을 수 있어요')
    }
    db.recommendedAt[me.id] = now()
    return ok(toRecommendations(me))
  }),

  http.post(api('/images'), async ({ request }) => {
    getMe(request)
    const file = (await request.formData()).get('file')
    if (!(file instanceof File)) return fail(400, 'I4001', '이미지 파일을 선택해 주세요')
    return ok({ imageUrl: await toImageUrl(file) })
  }),
]
