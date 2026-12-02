import { redirect } from 'next/navigation'
import Navigation from '@/components/layout/Navigation'
import { getUserAccess } from '@/lib/auth'
import { logActivity } from '@/lib/library/http'

export const dynamic = 'force-dynamic'

export default async function LibraryLayout({ children }: { children: React.ReactNode }) {
  const access = await getUserAccess()
  if (!access.userId) redirect('/sign-in?redirect_url=/library')
  if (!access.library.canView) {
    await logActivity(access.userId, 'library_access_denied', null, { path: '/library', role: access.role })
    redirect('/dashboard')
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
    </div>
  )
}
