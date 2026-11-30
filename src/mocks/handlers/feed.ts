import { http } from 'msw'
import type { FeedContentRequest, FeedMessageRequest } from '@/types/feed'
import { scheduleCommentReply, scheduleFeedComment } from '../bots'
import { db, nextId, now } from '../db'
import type { DemoFeed, DemoFeedMessage, DemoFeedReply, DemoNotification, DemoUser } from '../db'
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

const FEED_NOT_FOUND = () => new DemoApiError(404, 'F4001', '삭제되었거나 없는 피드예요')

function requireFeed(feedId: number) {
  const feed = db.feeds.find(({ id }) => id === feedId)
  if (!feed) throw FEED_NOT_FOUND()
  return feed
}

const toFeed = (feed: DemoFeed, me: DemoUser) => ({
  feedId: feed.id,
  userId: feed.userId,
  isMine: feed.userId === me.id,
  nickname: nicknameOf(feed.userId),
  profilePicture: findUser(feed.userId)?.profilePicture ?? null,
  music: toMusic(feed.musicId, me.id),
  content: feed.content,
  createdAt: feed.createdAt,
})

const toReply = (reply: DemoFeedReply, me: DemoUser) => ({
  replyId: reply.id,
  senderNickname: nicknameOf(reply.senderId),
  senderProfilePicture: findUser(reply.senderId)?.profilePicture ?? null,
  music: toMusic(reply.musicId, me.id),
  replyContent: reply.content,
  createdAt: reply.createdAt,
})

const repliesOf = (feedMessageId: number) =>
  db.replies
    .filter((reply) => reply.feedMessageId === feedMessageId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

const toOriginalMessage = (message: DemoFeedMessage, me: DemoUser) => ({
  feedMessageId: message.id,
  senderNickname: nicknameOf(message.senderId),
  senderProfilePicture: findUser(message.senderId)?.profilePicture ?? null,
  music: toMusic(message.musicId, me.id),
  messageContent: message.content,
  createdAt: message.createdAt,
})

const notify = (notification: Omit<DemoNotification, 'id' | 'isRead' | 'createdAt'>) =>
  db.notifications.push({ ...notification, id: nextId(), isRead: false, createdAt: now() })

export const feedHandlers = [
  http.get(api('/feeds/messages/sent'), ({ request }) => {
    const me = getMe(request)
    const url = new URL(request.url)
    const comments = db.feedMessages
      .filter((message) => message.senderId === me.id && !message.hiddenBySender)
      .map((message) => ({ kind: 'COMMENT' as const, message, reply: null }))
    const replies = db.replies
      .filter((reply) => reply.senderId === me.id && !reply.hiddenBySender)
      .flatMap((reply) => {
        const message = db.feedMessages.find(({ id }) => id === reply.feedMessageId)
        return message ? [{ kind: 'REPLY' as const, message, reply }] : []
      })
    const all = [...comments, ...replies].sort((a, b) =>
      (b.reply ?? b.message).createdAt.localeCompare((a.reply ?? a.message).createdAt),
    )
    const offset = Number(url.searchParams.get('cursor')) || 0
    const size = Number(url.searchParams.get('size')) || 20
    const page = all.slice(offset, offset + size)
    const hasNext = offset + size < all.length

    return ok({
      messages: page.map(({ kind, message, reply }) => {
        const feed = db.feeds.find(({ id }) => id === message.feedId)
        const receiverId = reply ? message.senderId : (feed?.userId ?? 0)
        return {
          type: kind,
          feedMessageId: message.id,
          replyId: reply?.id ?? null,
          feedId: message.feedId,
          receiverId,
          receiverNickname: nicknameOf(receiverId),
          music: toMusic((reply ?? message).musicId, me.id),
          messageContent: (reply ?? message).content,
          createdAt: (reply ?? message).createdAt,
        }
      }),
      hasNext,
      nextCursor: hasNext ? String(offset + size) : null,
    })
  }),

  http.delete(api('/feeds/messages/sent'), ({ request }) => {
    const me = getMe(request)
    db.feedMessages.forEach((message) => {
      if (message.senderId === me.id) message.hiddenBySender = true
    })
    db.replies.forEach((reply) => {
      if (reply.senderId === me.id) reply.hiddenBySender = true
    })
    return ok(null)
  }),

  http.get(api('/feeds/messages/replies/:replyId'), ({ request, params }) => {
    const me = getMe(request)
    const reply = db.replies.find(({ id }) => id === Number(params.replyId))
    const message = reply && db.feedMessages.find(({ id }) => id === reply.feedMessageId)
    if (!reply || !message) return fail(404, 'F4003', '삭제되었거나 없는 답장이에요')
    const replies = repliesOf(message.id)
    return ok({
      replyId: reply.id,
      feedId: message.feedId,
      isReplied: replies.some(({ senderId }) => senderId === me.id),
      originalMessage: toOriginalMessage(message, me),
      replies: replies.map((item) => toReply(item, me)),
    })
  }),

  http.post(api('/feeds/messages/:feedMessageId/replies'), async ({ request, params }) => {
    const me = getMe(request)
    const message = db.feedMessages.find(({ id }) => id === Number(params.feedMessageId))
    if (!message) return fail(404, 'F4002', '삭제되었거나 없는 코멘트예요')
    const feed = requireFeed(message.feedId)
    if (feed.userId !== me.id) return fail(403, 'F4005', '내 피드에 온 코멘트에만 답장할 수 있어요')
    if (repliesOf(message.id).some(({ senderId }) => senderId === me.id)) {
      return fail(409, 'F4006', '이미 답장한 코멘트예요')
    }
    const { musicId, replyContent } = await readJson<{ musicId: string; replyContent: string }>(
      request,
    )
    const reply: DemoFeedReply = {
      id: nextId(),
      feedMessageId: message.id,
      senderId: me.id,
      musicId: requireMusic(musicId).id,
      content: replyContent ?? '',
      createdAt: now(),
      hiddenBySender: false,
    }
    db.replies.push(reply)
    notify({
      userId: message.senderId,
      type: 'FEED_MESSAGE_REPLY',
      senderId: me.id,
      feedId: feed.id,
      feedMessageId: message.id,
      replyId: reply.id,
      letterId: null,
    })
    return ok(null, 201)
  }),

  http.get(api('/feeds'), ({ request }) => {
    const me = getMe(request)
    const feeds = db.feeds.filter((feed) => !isBlockedBetween(me.id, feed.userId)).sort(newestFirst)
    const { items, hasNext } = paginateByCursor(feeds, ({ id }) => id, new URL(request.url))
    return ok({ feeds: items.map((feed) => toFeed(feed, me)), hasNext })
  }),

  http.post(api('/feeds'), async ({ request }) => {
    const me = getMe(request)
    const { musicId, content } = await readJson<FeedContentRequest>(request)
    const feed: DemoFeed = {
      id: nextId(),
      userId: me.id,
      musicId: requireMusic(musicId).id,
      content: content ?? '',
      createdAt: now(),
    }
    db.feeds.push(feed)
    scheduleFeedComment(feed)
    return ok(toFeed(feed, me), 201)
  }),

  http.get(api('/feeds/:feedId'), ({ request, params }) => {
    const me = getMe(request)
    return ok(toFeed(requireFeed(Number(params.feedId)), me))
  }),

  http.put(api('/feeds/:feedId'), async ({ request, params }) => {
    const me = getMe(request)
    const feed = requireFeed(Number(params.feedId))
    if (feed.userId !== me.id) return fail(403, 'F4004', '내가 쓴 피드만 수정할 수 있어요')
    const { musicId, content } = await readJson<FeedContentRequest>(request)
    feed.musicId = requireMusic(musicId).id
    feed.content = content ?? ''
    return ok(toFeed(feed, me))
  }),

  http.delete(api('/feeds/:feedId'), ({ request, params }) => {
    const me = getMe(request)
    const feed = requireFeed(Number(params.feedId))
    if (feed.userId !== me.id) return fail(403, 'F4004', '내가 쓴 피드만 삭제할 수 있어요')
    const messageIds = new Set(
      db.feedMessages.filter(({ feedId }) => feedId === feed.id).map(({ id }) => id),
    )
    db.feeds = db.feeds.filter(({ id }) => id !== feed.id)
    db.feedMessages = db.feedMessages.filter(({ id }) => !messageIds.has(id))
    db.replies = db.replies.filter(({ feedMessageId }) => !messageIds.has(feedMessageId))
    db.notifications = db.notifications.filter(({ feedId }) => feedId !== feed.id)
    return ok(null)
  }),

  http.get(api('/feeds/:feedId/messages'), ({ request, params }) => {
    const me = getMe(request)
    const feed = requireFeed(Number(params.feedId))
    const messages = db.feedMessages
      .filter(({ feedId }) => feedId === feed.id)
      .sort(newestFirst)
      .map((message) => ({
        ...toOriginalMessage(message, me),
        replies: repliesOf(message.id).map((reply) => toReply(reply, me)),
      }))
    return ok({ messages })
  }),

  http.post(api('/feeds/:feedId/messages'), async ({ request, params }) => {
    const me = getMe(request)
    const feed = requireFeed(Number(params.feedId))
    if (feed.userId === me.id) return fail(400, 'F4007', '내 피드에는 코멘트를 남길 수 없어요')
    if (isBlockedBetween(me.id, feed.userId)) {
      return fail(403, 'U4012', '차단 관계인 사용자에게는 코멘트를 남길 수 없어요')
    }
    const { musicId, messageContent } = await readJson<FeedMessageRequest>(request)
    const message: DemoFeedMessage = {
      id: nextId(),
      feedId: feed.id,
      senderId: me.id,
      musicId: requireMusic(musicId).id,
      content: messageContent ?? '',
      createdAt: now(),
      hiddenBySender: false,
    }
    db.feedMessages.push(message)
    notify({
      userId: feed.userId,
      type: 'FEED_MESSAGE',
      senderId: me.id,
      feedId: feed.id,
      feedMessageId: message.id,
      replyId: null,
      letterId: null,
    })
    scheduleCommentReply(message)
    return ok(null, 201)
  }),
]
