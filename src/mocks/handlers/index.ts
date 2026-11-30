import { etcHandlers } from './etc'
import { feedHandlers } from './feed'
import { letterHandlers } from './letter'
import { musicHandlers } from './music'
import { notificationHandlers } from './notification'
import { roomHandlers } from './room'
import { userHandlers } from './user'

export const handlers = [
  ...musicHandlers,
  ...etcHandlers,
  ...feedHandlers,
  ...notificationHandlers,
  ...letterHandlers,
  ...roomHandlers,
  ...userHandlers,
]
