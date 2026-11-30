import type { MessagePayload } from 'firebase/messaging'

type ForegroundListener = (payload: MessagePayload) => void

const listeners = new Set<ForegroundListener>()

export const listenForegroundMessage = (listener: ForegroundListener) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function emitDemoPush(link: string) {
  const payload: MessagePayload = {
    data: { link },
    messageId: `demo-${Date.now()}`,
    from: 'tuneet-demo',
    collapseKey: '',
  }
  listeners.forEach((listener) => listener(payload))
}
