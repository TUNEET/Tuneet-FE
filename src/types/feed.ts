import type { SearchedSong } from './music'
import type { Song } from './song'

export type Feed = {
  id: number
  nickname: string
  song: Song
  content: string
  createdAt: string
}

export type ExploreFeed = Feed & {
  song: SearchedSong
  userId: number | null
  isMine: boolean
  liked: boolean
}

export type FeedMusicResponse = {
  musicId: string
  title: string
  artist: string
  musicPicture: string | null
  liked?: boolean | null
}

export type FeedResponse = {
  feedId: number
  userId?: number | null
  isMine?: boolean
  nickname: string
  profilePicture?: string | null
  music: FeedMusicResponse
  content: string
  createdAt: string
}

export type FeedListResponse = {
  feeds: FeedResponse[]
  hasNext: boolean
}

export type FeedContentRequest = {
  musicId: string
  content: string
}

export type SentFeedMessageResponse = {
  type: 'COMMENT' | 'REPLY'
  feedMessageId: number
  replyId: number | null
  feedId: number
  receiverId: number
  receiverNickname: string
  music: FeedMusicResponse
  messageContent: string
  createdAt: string
}

export type SentFeedMessageListResponse = {
  messages: SentFeedMessageResponse[]
  hasNext: boolean
  nextCursor: string | null
}

export type FeedMessageRequest = {
  musicId: string
  messageContent: string
}
