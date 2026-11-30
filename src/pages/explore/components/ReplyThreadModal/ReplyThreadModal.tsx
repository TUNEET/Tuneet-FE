import { useState } from 'react'
import { Modal } from '@/components/common/Modal/Modal'
import type { FeedComment } from '@/types/notification'
import { FeedCommentsCard } from '../FeedCommentsCard/FeedCommentsCard'
import { FeedDetailModal } from '../FeedDetailModal/FeedDetailModal'

type ReplyThreadModalProps = {
  replyId: number
  onClose: () => void
}

export function ReplyThreadModal({ replyId, onClose }: ReplyThreadModalProps) {
  const [opened, setOpened] = useState<FeedComment | null>(null)

  if (opened) {
    return (
      <FeedDetailModal
        feed={{
          id: replyId,
          nickname: opened.nickname,
          song: opened.song,
          content: opened.message,
          createdAt: opened.createdAt,
        }}
        commentable={false}
        onClose={() => setOpened(null)}
      />
    )
  }

  return (
    <Modal open onClose={onClose} labelledBy="feed-comments-title">
      <FeedCommentsCard replyId={replyId} onSelect={setOpened} />
    </Modal>
  )
}
