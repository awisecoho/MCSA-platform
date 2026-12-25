import { redirect } from 'next/navigation'
import Navigation from '@/components/layout/Navigation'
import { getUserAccess } from '@/lib/auth'
import { allPublished } from '@/lib/library/repo'
import FileReviewChecklist from './FileReviewChecklist'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'File review checklist · Fleet Resource Center Admin' }

/** Admin only. A checklist for reviewing a claim file; nothing is saved. */
export default async function FileReviewPage() {
  const access = await getUserAccess()
  if (!access.userId) redirect('/sign-in?redirect_url=/admin/file-review')
  if (access.role !== 'admin') redirect('/dashboard')

  const entries = (await allPublished()).map(e => ({ slug: e.slug, title: e.title, category: e.category }))

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#063456]">File review checklist</h1>
          <p className="text-sm text-gray-500">
            Pick the vehicle type and work down the list. Nothing you tick is saved, and the list clears when you leave this page.
            No claim details are entered or stored here.
          </p>
        </div>
        <FileReviewChecklist entries={entries} />
      </main>
    </div>
  )
}
