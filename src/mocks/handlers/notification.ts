import { http } from 'msw'
import { db } from '../db'
import type { DemoNotification, DemoUser } from '../db'
import {
  api,
  getMe,
  isBlockedBetween,
  newestFirst,
  nicknameOf,
  ok,
  paginateByCursor,
  toMusic,
} from '../utils'

function getSource({ type, feedMessageId, replyId, letterId }: DemoNotification) {
  if (type === 'FEED_MESSAGE_REPLY') return db.replies.find(({ id }) => id === replyId)
  if (type === 'LETTER') return db.letters.find(({ id }) => id === letterId)
  return db.feedMessages.find(({ id }) => id === feedMessageId)
}

function toNotification(notification: DemoNotification, me: DemoUser) {
  const source = getSource(notification)
  if (!source) return null
  const isReplied =
    notification.type === 'FEED_MESSAGE'
      ? db.replies.some(
          (reply) => reply.feedMessageId === notification.feedMessageId && reply.senderId === me.id,
        )
      : null
  return {
    notificationId: notification.id,
    type: notification.type,
    senderNickname: nicknameOf(notification.senderId),
    feedId: notification.feedId,
    feedMessageId: notification.feedMessageId,
    replyId: notification.replyId,
    messageContent: source.content,
    music: toMusic(source.musicId, me.id),
    isRead: notification.isRead,
    isReplied,
    createdAt: notification.createdAt,
  }
}

export const notificationHandlers = [
  http.get(api('/notifications'), ({ request }) => {
    const me = getMe(request)
    const mine = db.notifications
      .filter(({ userId, senderId }) => userId === me.id && !isBlockedBetween(me.id, senderId))
      .filter((notification) => getSource(notification))
      .sort(newestFirst)
    const { items, hasNext } = paginateByCursor(mine, ({ id }) => id, new URL(request.url))
    const notifications = items.flatMap((item) => toNotification(item, me) ?? [])
    return ok({ notifications, hasNext })
  }),

  http.delete(api('/notifications'), ({ request }) => {
    const me = getMe(request)
    db.notifications = db.notifications.filter(
      ({ userId, type }) => userId !== me.id || type === 'LETTER',
    )
    return ok(null)
  }),

  http.post(api('/notifications/tokens'), () => ok(null)),
  http.delete(api('/notifications/tokens'), () => ok(null)),
]
