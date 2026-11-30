import { emitDemoPush } from './demoPush'
import { db, isBotUser, nextId, now, persist } from './db'
import type { DemoFeed, DemoFeedMessage, DemoLetter } from './db'
import { findUser, isBlockedBetween } from './utils'

const REACTION_DELAY_MS = 6000

const LETTER_REPLIES = [
  '편지 고마워요! 보내주신 노래 듣고 하루 종일 기분이 좋았어요. 저도 요즘 자주 듣는 노래 하나 보내요',
  '우와 취향이 정말 비슷하네요. 이 노래도 분명 마음에 드실 거예요!',
  '보내주신 노래 처음 들어봤는데 바로 플레이리스트에 담았어요. 답장으로 제 최애곡 드려요',
]

const COMMENT_REPLIES = [
  '추천해주신 노래 너무 좋아요! 답례로 이 노래 들어보세요',
  '코멘트 고마워요. 저도 이 노래 엄청 좋아해요!',
  '덕분에 좋은 노래 알게 됐어요. 이 노래도 같이 들어봐요',
]

const FEED_COMMENTS = [
  '이 노래 저도 정말 좋아해요! 비슷한 분위기로 이 노래 추천해요',
  '피드 보고 바로 들으러 왔어요. 이 노래도 꼭 들어보세요',
  '취향 저격이에요. 이 노래도 같이 들으면 좋을 것 같아요',
]

const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)]

const pickBotMusic = (botId: number, exceptMusicId: string) => {
  const bot = findUser(botId)
  const candidates = bot?.musicIds.filter((id) => id !== exceptMusicId) ?? []
  return candidates.length > 0 ? pick(candidates) : (bot?.profileMusicId ?? exceptMusicId)
}

const canReact = (botId: number, userId: number) =>
  isBotUser(botId) && findUser(botId) && findUser(userId) && !isBlockedBetween(botId, userId)

const later = (react: () => string | null) => {
  window.setTimeout(() => {
    const link = react()
    if (!link) return
    persist()
    emitDemoPush(link)
  }, REACTION_DELAY_MS)
}

export function scheduleLetterReply(letter: DemoLetter) {
  const { senderId, receiverId } = letter
  later(() => {
    if (!canReact(receiverId, senderId)) return null
    if (!db.letters.some(({ id }) => id === letter.id)) return null

    const reply: DemoLetter = {
      id: nextId(),
      senderId: receiverId,
      receiverId: senderId,
      musicId: pickBotMusic(receiverId, letter.musicId),
      content: pick(LETTER_REPLIES),
      isRandom: false,
      parentId: letter.id,
      isRead: false,
      createdAt: now(),
      deletedByReceiver: false,
      deletedBySender: false,
    }
    db.letters.push(reply)
    db.notifications.push({
      id: nextId(),
      userId: senderId,
      type: 'LETTER',
      senderId: receiverId,
      feedId: null,
      feedMessageId: null,
      replyId: null,
      letterId: reply.id,
      isRead: false,
      createdAt: reply.createdAt,
    })
    return `/matching/letters/${reply.id}`
  })
}

export function scheduleCommentReply(message: DemoFeedMessage) {
  const feed = db.feeds.find(({ id }) => id === message.feedId)
  if (!feed) return
  const ownerId = feed.userId
  later(() => {
    if (!canReact(ownerId, message.senderId)) return null
    if (!db.feedMessages.some(({ id }) => id === message.id)) return null
    if (db.replies.some(({ feedMessageId }) => feedMessageId === message.id)) return null

    const reply = {
      id: nextId(),
      feedMessageId: message.id,
      senderId: ownerId,
      musicId: pickBotMusic(ownerId, message.musicId),
      content: pick(COMMENT_REPLIES),
      createdAt: now(),
      hiddenBySender: false,
    }
    db.replies.push(reply)
    db.notifications.push({
      id: nextId(),
      userId: message.senderId,
      type: 'FEED_MESSAGE_REPLY',
      senderId: ownerId,
      feedId: feed.id,
      feedMessageId: message.id,
      replyId: reply.id,
      letterId: null,
      isRead: false,
      createdAt: reply.createdAt,
    })
    return '/explore/notifications'
  })
}

export function scheduleFeedComment(feed: DemoFeed) {
  later(() => {
    if (!db.feeds.some(({ id }) => id === feed.id)) return null
    const bots = db.users.filter(({ id }) => canReact(id, feed.userId))
    if (bots.length === 0) return null
    const bot = pick(bots)

    const message: DemoFeedMessage = {
      id: nextId(),
      feedId: feed.id,
      senderId: bot.id,
      musicId: pickBotMusic(bot.id, feed.musicId),
      content: pick(FEED_COMMENTS),
      createdAt: now(),
      hiddenBySender: false,
    }
    db.feedMessages.push(message)
    db.notifications.push({
      id: nextId(),
      userId: feed.userId,
      type: 'FEED_MESSAGE',
      senderId: bot.id,
      feedId: feed.id,
      feedMessageId: message.id,
      replyId: null,
      letterId: null,
      isRead: false,
      createdAt: message.createdAt,
    })
    return '/explore/notifications'
  })
}
