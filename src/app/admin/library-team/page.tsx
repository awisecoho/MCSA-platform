import Link from 'next/link'
import { redirect } from 'next/navigation'
import { clerkClient } from '@clerk/nextjs/server'
import Navigation from '@/components/layout/Navigation'
import { getUserAccess, isStaffMetadata } from '@/lib/auth'
import StaffToggle from './StaffToggle'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Library team · Fleet Resource Center Admin' }

export default async function LibraryTeamPage({ searchParams }: { searchParams: { q?: string } }) {
  const access = await getUserAccess()
  if (!access.userId) redirect('/sign-in')
  if (access.role !== 'admin') redirect('/dashboard')

  const q = (searchParams.q ?? '').trim().slice(0, 100)
  const client = await clerkClient()
  const { data } = await client.users.getUserList({ limit: 200, orderBy: '-created_at', ...(q ? { query: q } : {}) })
  const users = data
    .map(u => ({
      id: u.id,
      name: [u.firstName, u.lastName].filter(Boolean).join(' ') || '—',
      email: u.emailAddresses[0]?.emailAddress ?? '',
      isAdmin: (u.publicMetadata as Record<string, unknown>)?.role === 'admin',
      staff: isStaffMetadata(u.publicMetadata),
    }))
    .sort((a, b) => Number(b.isAdmin || b.staff) - Number(a.isAdmin || a.staff) || a.email.localeCompare(b.email))
  const teamCount = users.filter(u => u.isAdmin || u.staff).length

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-5">
        <div>
          <Link href="/library" className="text-sm text-gray-500 hover:text-[#063456]">← Library</Link>
          <h1 className="text-2xl font-bold text-[#063456] mt-1">Library team</h1>
          <p className="text-sm text-gray-500">
            {teamCount} with access. Turn on access for each appraiser; they can write and submit, and only admins publish.
          </p>
        </div>
        <form className="flex gap-2">
          <input name="q" defaultValue={q} placeholder="Search by name or email"
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-400" />
          <button className="px-4 py-2 rounded-lg bg-[#063456] text-white text-sm">Search</button>
        </form>
        <ul className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
          {users.length === 0 && <li className="p-6 text-center text-gray-500 text-sm">No users found. They need to sign up first.</li>}
          {users.map(u => (
            <li key={u.id} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">{u.name}</div>
                <div className="text-xs text-gray-500 truncate">{u.email}</div>
              </div>
              <StaffToggle userId={u.id} initial={u.staff} locked={u.isAdmin} />
            </li>
          ))}
        </ul>
        {data.length === 200 && <p className="text-xs text-gray-400">Showing the newest 200 users. Search to find others.</p>}
      </div>
    </div>
  )
}
