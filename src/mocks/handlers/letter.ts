import { http } from 'msw'
import type { LetterContentRequest } from '@/types/letter'
import { scheduleLetterReply } from '../bots'
import { db, isBotUser, nextId, now } from '../db'
import type { DemoLetter, DemoUser } from '../db'
import {
  api,
  DemoApiError,
  fail,
  findUser,
  getMe,
  isBlockedBetween,
  newestFirst,
  nicknameOf,
  ok,
  paginateByCursor,
  readJson,
  requireMusic,
  toMusic,
} from '../utils'

const DAILY_LETTER_LIMIT = 3

const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString()

const sentTodayCount = (userId: number) =>
  db.letters.filter(
    (letter) => letter.senderId === userId && letter.parentId === null && isToday(letter.createdAt),
  ).length

const getQuota = (userId: number) => ({
  remaining: Math.max(0, DAILY_LETTER_LIMIT - sentTodayCount(userId)),
  limit: DAILY_LETTER_LIMIT,
})

function requireQuota(userId: number) {
  if (getQuota(userId).remaining === 0) {
    throw new DemoApiError(400, 'L4004', '오늘 보낼 수 있는 편지를 모두 보냈어요')
  }
}

const hasReplied = (letter: DemoLetter, meId: number) =>
  db.letters.some(({ parentId, senderId }) => parentId === letter.id && senderId === meId)

function toReceivedLetter(letter: DemoLetter, me: DemoUser) {
  const parent = letter.parentId ? db.letters.find(({ id }) => id === letter.parentId) : null
  return {
    letterId: letter.id,
    senderId: letter.senderId,
    senderNickname: nicknameOf(letter.senderId),
    music: toMusic(letter.musicId, me.id),
    letterContent: letter.content,
    isRead: letter.isRead,
    createdAt: letter.createdAt,
    isReply: letter.parentId !== null,
    isReplied: hasReplied(letter, me.id),
    parentLetter: parent
      ? {
          letterId: parent.id,
          letterContent: parent.content,
          music: toMusic(parent.musicId, me.id),
          createdAt: parent.createdAt,
        }
      : null,
  }
}

const toSentLetter = (letter: DemoLetter, me: DemoUser) => ({
  letterId: letter.id,
  receiverId: letter.receiverId,
  receiverNickname: nicknameOf(letter.receiverId),
  music: toMusic(letter.musicId, me.id),
  letterContent: letter.content,
  isRandom: letter.isRandom,
  isReply: letter.parentId !== null,
  createdAt: letter.createdAt,
})

const toSendResponse = (letter: DemoLetter, me: DemoUser) => ({
  letterId: letter.id,
  senderNickname: nicknameOf(letter.senderId),
  receiverNickname: nicknameOf(letter.receiverId),
  music: toMusic(letter.musicId, me.id),
  letterContent: letter.content,
  createdAt: letter.createdAt,
})

function createLetter(
  me: DemoUser,
  receiverId: number,
  { musicId, letterContent }: LetterContentRequest,
  extra: Pick<DemoLetter, 'isRandom' | 'parentId'>,
) {
  const letter: DemoLetter = {
    id: nextId(),
    senderId: me.id,
    receiverId,
    musicId: requireMusic(musicId).id,
    content: letterContent ?? '',
    isRead: false,
    createdAt: now(),
    deletedByReceiver: false,
    deletedBySender: false,
    ...extra,
  }
  db.letters.push(letter)
  db.notifications.push({
    id: nextId(),
    userId: receiverId,
    type: 'LETTER',
    senderId: me.id,
    feedId: null,
    feedMessageId: null,
    replyId: null,
    letterId: letter.id,
    isRead: false,
    createdAt: letter.createdAt,
  })
  if (extra.parentId === null) scheduleLetterReply(letter)
  return letter
}

function checkReceiver(me: DemoUser, receiverId: number) {
  const receiver = findUser(receiverId)
  if (!receiver || !receiver.nickname) {
    throw new DemoApiError(404, 'U4002', '탈퇴했거나 없는 사용자예요')
  }
  if (receiver.id === me.id) throw new DemoApiError(400, 'L4002', '나에게는 편지를 보낼 수 없어요')
  if (isBlockedBetween(me.id, receiver.id)) {
    throw new DemoApiError(403, 'U4012', '차단 관계인 사용자에게는 편지를 보낼 수 없어요')
  }
  if (!receiver.settings.letterReceivable) {
    throw new DemoApiError(400, 'L4003', '편지를 받지 않는 사용자예요')
  }
}

const receivedOf = (me: DemoUser) =>
  db.letters
    .filter((letter) => letter.receiverId === me.id && !letter.deletedByReceiver)
    .filter((letter) => !isBlockedBetween(me.id, letter.senderId))
    .sort(newestFirst)

export const letterHandlers = [
  http.get(api('/letters/remaining'), ({ request }) => ok(getQuota(getMe(request).id))),

  http.get(api('/letters/sent'), ({ request }) => {
    const me = getMe(request)
    const sent = db.letters
      .filter((letter) => letter.senderId === me.id && !letter.deletedBySender)
      .sort(newestFirst)
    const { items, hasNext } = paginateByCursor(sent, ({ id }) => id, new URL(request.url))
    return ok({ letters: items.map((letter) => toSentLetter(letter, me)), hasNext })
  }),

  http.delete(api('/letters/sent'), ({ request }) => {
    const me = getMe(request)
    db.letters.forEach((letter) => {
      if (letter.senderId === me.id) letter.deletedBySender = true
    })
    return ok(null)
  }),

  http.post(api('/letters/random'), async ({ request }) => {
    const me = getMe(request)
    requireQuota(me.id)
    const candidates = db.users.filter(
      (user) =>
        user.id !== me.id &&
        isBotUser(user.id) &&
        user.settings.letterReceivable &&
        !isBlockedBetween(me.id, user.id),
    )
    if (candidates.length === 0) {
      return fail(404, 'L4005', '지금은 편지를 받을 수 있는 사용자가 없어요')
    }
    const receiver = candidates[Math.floor(Math.random() * candidates.length)]
    const body = await readJson<LetterContentRequest>(request)
    const letter = createLetter(me, receiver.id, body, { isRandom: true, parentId: null })
    return ok(toSendResponse(letter, me), 201)
  }),

  http.get(api('/letters'), ({ request }) => {
    const me = getMe(request)
    const { items, hasNext } = paginateByCursor(
      receivedOf(me),
      ({ id }) => id,
      new URL(request.url),
    )
    return ok({ letters: items.map((letter) => toReceivedLetter(letter, me)), hasNext })
  }),

  http.post(api('/letters'), async ({ request }) => {
    const me = getMe(request)
    const body = await readJson<LetterContentRequest & { receiverId: number }>(request)
    checkReceiver(me, Number(body.receiverId))
    requireQuota(me.id)
    const letter = createLetter(me, Number(body.receiverId), body, {
      isRandom: false,
      parentId: null,
    })
    return ok(toSendResponse(letter, me), 201)
  }),

  http.delete(api('/letters'), ({ request }) => {
    const me = getMe(request)
    db.letters.forEach((letter) => {
      if (letter.receiverId === me.id) letter.deletedByReceiver = true
    })
    return ok(null)
  }),

  http.get(api('/letters/:letterId'), ({ request, params }) => {
    const me = getMe(request)
    const letter = receivedOf(me).find(({ id }) => id === Number(params.letterId))
    if (!letter) return fail(404, 'L4001', '편지를 찾을 수 없어요')
    const response = toReceivedLetter(letter, me)
    letter.isRead = true
    db.notifications.forEach((notification) => {
      if (notification.letterId === letter.id) notification.isRead = true
    })
    return ok(response)
  }),

  http.delete(api('/letters/:letterId'), ({ request, params }) => {
    const me = getMe(request)
    const letter = receivedOf(me).find(({ id }) => id === Number(params.letterId))
    if (!letter) return fail(404, 'L4001', '편지를 찾을 수 없어요')
    letter.deletedByReceiver = true
    return ok(null)
  }),

  http.post(api('/letters/:letterId/replies'), async ({ request, params }) => {
    const me = getMe(request)
    const original = receivedOf(me).find(({ id }) => id === Number(params.letterId))
    if (!original) return fail(404, 'L4001', '편지를 찾을 수 없어요')
    if (hasReplied(original, me.id)) return fail(409, 'L4007', '이미 답장한 편지예요')
    if (!findUser(original.senderId)) return fail(404, 'L4006', '탈퇴한 사용자예요')
    const body = await readJson<LetterContentRequest>(request)
    const letter = createLetter(me, original.senderId, body, {
      isRandom: false,
      parentId: original.id,
    })
    return ok(toSendResponse(letter, me), 201)
  }),
]
