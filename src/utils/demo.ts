import { clearProfileSetupPending, setTokens } from './auth'
import { invalidateRequest } from './requestCache'

export const IS_DEMO = import.meta.env.VITE_DEMO_MODE === 'true'

const DEMO_SESSION_KEY = 'tuneetDemoSession'

const DEMO_TOKENS = { accessToken: 'demo-access-1', refreshToken: 'demo-refresh-1' }

/** 데모 계정(앙앙이)으로 로그인한다 */
export function loginAsDemoUser() {
  invalidateRequest()
  clearProfileSetupPending()
  setTokens(DEMO_TOKENS)
}

export function startDemoSession() {
  try {
    if (sessionStorage.getItem(DEMO_SESSION_KEY)) return
    sessionStorage.setItem(DEMO_SESSION_KEY, 'started')
  } catch {}
  loginAsDemoUser()
}
