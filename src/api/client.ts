import type { TokenResponse, UserDto } from './types'

const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) {
    const details = Object.values(error.fields ?? {})
    return details.length ? details.join(' · ') : error.message
  }
  return 'Une erreur inattendue est survenue.'
}

type Request = { method?: string; body?: object }

async function send<T>(path: string, { method, body }: Request, accessToken?: string): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' })
  if (body) headers.set('Content-Type', 'application/json')
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(75_000),
    })
  } catch {
    throw new ApiError(0, 'NETWORK', 'Le serveur est inaccessible ou met trop de temps à répondre.')
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new ApiError(response.status, error?.code ?? '', error?.message ?? `Erreur HTTP ${response.status}.`, error?.fields)
  }
  return response.status === 204 ? undefined as T : response.json()
}

type Session = TokenResponse & { expiresAt: number; generation: number }
let session: Session | null = null
let generation = 0
let sessionExpired = false
let refresh: Promise<Session> | undefined
const listeners = new Set<() => void>()

function setSession(tokens: TokenResponse | null) {
  session = tokens && { ...tokens, expiresAt: Date.now() + tokens.expiresIn * 1000, generation }
  listeners.forEach((listener) => listener())
  return session
}

function clearSession(expired = false) {
  generation += 1
  refresh = undefined
  sessionExpired = expired
  setSession(null)
}

const expired = () => new ApiError(401, 'SESSION_EXPIRED', 'Votre session a expiré. Reconnectez-vous.')

export const auth = {
  user: (): UserDto | null => session?.user ?? null,
  sessionExpired: () => sessionExpired,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  },
  async login(email: string, password: string) {
    const tokens = await send<TokenResponse>('/api/auth/login', { method: 'POST', body: { email, password } })
    generation += 1
    sessionExpired = false
    setSession(tokens)
  },
  logout: () => clearSession(),
  updateUser(user: UserDto) {
    if (session?.user.id !== user.id) return
    if (!user.enabled) auth.logout()
    else {
      session.user = user
      listeners.forEach((listener) => listener())
    }
  },
}

function renew(previous: Session): Promise<Session> {
  if (!session || session.generation !== previous.generation) return Promise.reject(expired())
  if (session !== previous) return Promise.resolve(session)

  refresh ??= send<TokenResponse>('/api/auth/refresh', {
    method: 'POST',
    body: { refreshToken: previous.refreshToken },
  }).then((tokens) => {
    if (session !== previous) throw expired()
    return setSession(tokens)!
  }).catch((error: unknown) => {
    if (session === previous && error instanceof ApiError && [401, 403].includes(error.status)) {
      clearSession(true)
      throw expired()
    }
    throw error
  }).finally(() => {
    if (refresh === pending) refresh = undefined
  })
  const pending = refresh
  return pending
}

export async function request<T>(path: string, options: Request = {}): Promise<T> {
  if (!session) throw expired()
  const current = Date.now() >= session.expiresAt ? await renew(session) : session
  try {
    return await send<T>(path, options, current.accessToken)
  } catch (error) {
    // Une panne simulée peut aussi répondre 401. Seul un refus du jeton déclenche le renouvellement.
    if (!(error instanceof ApiError && error.status === 401 && error.code === 'UNAUTHORIZED')) throw error

    const next = await renew(current)
    try {
      return await send<T>(path, options, next.accessToken)
    } catch (retryError) {
      if (session === next && retryError instanceof ApiError && retryError.status === 401 && retryError.code === 'UNAUTHORIZED') {
        clearSession(true)
        throw expired()
      }
      throw retryError
    }
  }
}

export function query(path: string, params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value))
  }
  return search.size ? `${path}?${search}` : path
}
