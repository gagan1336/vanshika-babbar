import crypto from 'node:crypto'
import { cookies } from 'next/headers'

export type UserRole = 'admin' | 'agency'

export interface SessionUser {
  role: UserRole
  label: string
  exp: number
}

const COOKIE_NAME = 'vb_atelier_session'
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 hours

const globalForAuth = globalThis as typeof globalThis & {
  __vbEphemeralSessionSecret?: string
}

function getSessionSecret(): string {
  if (process.env.ADMIN_SESSION_SECRET) {
    return process.env.ADMIN_SESSION_SECRET
  }
  if (!globalForAuth.__vbEphemeralSessionSecret) {
    globalForAuth.__vbEphemeralSessionSecret = crypto.randomBytes(32).toString('hex')
  }
  return globalForAuth.__vbEphemeralSessionSecret
}

export function isUsingDefaultCredentials(): boolean {
  return (
    !process.env.ADMIN_PASSWORD ||
    !process.env.AGENCY_PASSWORD ||
    !process.env.ADMIN_SESSION_SECRET
  )
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export function verifyRoleCredentials(role: UserRole, password: string): boolean {
  const configuredAdmin = process.env.ADMIN_PASSWORD
  const configuredAgency = process.env.AGENCY_PASSWORD
  const isProduction = process.env.NODE_ENV === 'production'

  if (
    isProduction &&
    ((role === 'admin' && !configuredAdmin) || (role === 'agency' && !configuredAgency))
  ) {
    return false
  }

  const adminPwd = configuredAdmin || 'vb-house-admin-2026'
  const agencyPwd = configuredAgency || 'agency-x-lead-2026'
  if (role === 'admin') {
    return safeEqual(password, adminPwd)
  }
  return safeEqual(password, agencyPwd)
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url')
}

export function createSessionToken(role: UserRole): string {
  const payload: SessionUser = {
    role,
    label: role === 'admin' ? 'House Leadership (Admin)' : 'Agency X Marketing',
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = signPayload(payloadB64)
  return `${payloadB64}.${sig}`
}

export function parseSessionToken(token: string | undefined): SessionUser | null {
  if (!token || !token.includes('.')) return null
  const [payloadB64, sig] = token.split('.')
  if (!payloadB64 || !sig) return null
  const expectedSig = signPayload(payloadB64)
  if (!safeEqual(sig, expectedSig)) return null
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as SessionUser
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    if (parsed.role !== 'admin' && parsed.role !== 'agency') {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export async function getServerSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(COOKIE_NAME)?.value
  return parseSessionToken(raw)
}

export function getSessionCookieConfig(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  }
}

export function getClearSessionCookieConfig() {
  return {
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  }
}
