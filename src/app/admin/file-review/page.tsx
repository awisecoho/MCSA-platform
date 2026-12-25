import { redirect } from 'next/navigation'
import Navigation from '@/components/layout/Navigation'
import { getUserAccess } from '@/lib/auth'
import { allPublished } from '@/lib/library/repo'
import { allFacts } from '@/lib/reference/unit-facts-repo'
import { allComponents } from '@/lib/reference/unit-components-repo'
import { UNIT_TYPES } from '@/lib/reference/unit-types'
import { unitReviewFor, type UnitReview } from '@/lib/file-review/unit-review'
import FileReviewChecklist from './FileReviewChecklist'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'File review checklist · Fleet Resource Center Admin' }

/** Admin only. A checklist for reviewing a claim file; nothing is saved. */
export default async function FileReviewPage() {
  const access = await getUserAccess()
  if (!access.userId) redirect('/sign-in?redirect_url=/admin/file-review')
  if (access.role !== 'admin') redirect('/dashboard')

  const [library, facts, components] = await Promise.all([allPublished(), allFacts(), allComponents()])
  const entries = library.map(e => ({ slug: e.slug, title: e.title, category: e.category }))

  // Unit-type checks come only from published facts and component rows.
  const published = { facts: facts.filter(f => f.status === 'published'), components: components.filter(c => c.status === 'published') }
  const unitTypes = UNIT_TYPES.map(t => ({ slug: t.slug, label: t.label, category: t.category as string }))
  const reviews: Record<string, UnitReview> = Object.fromEntries(
    UNIT_TYPES.map(t => [t.slug, unitReviewFor(t.slug, published.facts, published.components)]))

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#063456]">File review checklist</h1>
          <p className="text-sm text-gray-500">
            Pick the unit type, or just the vehicle type, and work down the list. Unit-type checks show the published fact or maker document behind each one, so you can walk a trainee through why it matters. Nothing you tick is saved, and the list clears when you leave this page.
            No claim details are entered or stored here.
          </p>
        </div>
        <FileReviewChecklist entries={entries} unitTypes={unitTypes} reviews={reviews} />
      </main>
    </div>
  )
}
