import type { Metadata } from 'next'
import { getServerSession, isUsingDefaultCredentials } from '@/lib/auth'
import { AdminDashboard } from '@/components/admin-dashboard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Client & Agency Portal',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminPage() {
  const session = await getServerSession()

  return (
    <main className="min-h-screen bg-ivory text-chocolate">
      <AdminDashboard
        initialSession={{
          authenticated: Boolean(session),
          role: session?.role,
          label: session?.label,
          usingDefaultCredentials: isUsingDefaultCredentials(),
        }}
      />
    </main>
  )
}
