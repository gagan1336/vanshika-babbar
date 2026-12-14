import { NextResponse } from 'next/server'
import {
  createSessionToken,
  getClearSessionCookieConfig,
  getServerSession,
  getSessionCookieConfig,
  isUsingDefaultCredentials,
  verifyRoleCredentials,
  type UserRole,
} from '@/lib/auth'

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json(
      {
        authenticated: false,
        usingDefaultCredentials: isUsingDefaultCredentials(),
      },
      { status: 401 }
    )
  }
  return NextResponse.json({
    authenticated: true,
    role: session.role,
    label: session.label,
    usingDefaultCredentials: isUsingDefaultCredentials(),
  })
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const role: UserRole = body.role === 'agency' ? 'agency' : 'admin'
    const password = typeof body.password === 'string' ? body.password : ''

    if (!verifyRoleCredentials(role, password)) {
      return NextResponse.json(
        { error: 'Invalid credentials for selected role.' },
        { status: 401 }
      )
    }

    const token = createSessionToken(role)
    const response = NextResponse.json({
      authenticated: true,
      role,
      label: role === 'admin' ? 'House Leadership (Admin)' : 'Agency X Marketing',
      usingDefaultCredentials: isUsingDefaultCredentials(),
    })
    response.cookies.set(getSessionCookieConfig(token))
    return response
  } catch {
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 })
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false })
  response.cookies.set(getClearSessionCookieConfig())
  return response
}
