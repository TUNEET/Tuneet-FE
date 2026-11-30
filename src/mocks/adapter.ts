import axios, { AxiosError } from 'axios'
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { getResponse } from 'msw'
import { persist } from './db'
import { handlers } from './handlers'
import { DemoApiError, fail } from './utils'

const LATENCY_MS = { min: 120, max: 380 }

const wait = () =>
  new Promise((resolve) =>
    setTimeout(resolve, LATENCY_MS.min + Math.random() * (LATENCY_MS.max - LATENCY_MS.min)),
  )

function toRequest(config: InternalAxiosRequestConfig) {
  const url = new URL(axios.getUri(config), window.location.origin)
  const method = (config.method ?? 'get').toUpperCase()
  const headers = new Headers()
  Object.entries(config.headers.toJSON()).forEach(([key, value]) => {
    if (value === undefined || value === null) return
    if (config.data instanceof FormData && key.toLowerCase() === 'content-type') return
    headers.set(key, String(value))
  })
  const hasBody = method !== 'GET' && method !== 'HEAD' && config.data !== undefined
  return new Request(url, { method, headers, body: hasBody ? config.data : undefined })
}

async function resolve(request: Request) {
  try {
    return (
      (await getResponse(handlers, request)) ??
      fail(404, 'COMMON404', `데모에서 지원하지 않는 요청이에요 (${request.method} ${request.url})`)
    )
  } catch (error) {
    if (error instanceof DemoApiError) return fail(error.status, error.code, error.message)
    console.error('[demo] 핸들러 오류', error)
    return fail(500, 'COMMON500', '잠시 후 다시 시도해 주세요.')
  }
}

export const demoAdapter: AxiosAdapter = async (config) => {
  const request = toRequest(config)
  await wait()
  const response = await resolve(request)
  persist()

  const axiosResponse: AxiosResponse = {
    data: await response.text(),
    status: response.status,
    statusText: response.statusText,
    headers: Object.fromEntries(response.headers.entries()),
    config,
    request,
  }

  const validateStatus =
    config.validateStatus ?? ((status: number) => status >= 200 && status < 300)
  if (validateStatus(response.status)) return axiosResponse

  throw new AxiosError(
    `Request failed with status code ${response.status}`,
    response.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
    config,
    request,
    axiosResponse,
  )
}
