import Link from 'next/link'
import { getUserAccess } from '@/lib/auth'
import { reviewQueue, listDrafts } from '@/lib/library/repo'
import { displayNames } from '@/lib/library/people'
import { categoryLabel, ITEM_TYPE_LABELS } from '@/lib/library/categories'
import StatusActions from '@/components/library/StatusActions'
import ReviewPublishButton from '@/components/library/ReviewPublishButton'
import { checkEntryRules, onlyNeedsReviewDate, stampReviewed, todayInNewYork } from '@/lib/library/entry-rules'

export const metadata = { title: 'Review queue · Fleet Resource Center Library' }

function waited(iso: string | null): { text: string; old: boolean } {
  if (!iso) return { text: '—', old: false }
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
  return { text: days === 0 ? 'today' : `${days} day${days === 1 ? '' : 's'}`, old: days >= 3 }
}

export default async function ReviewPage() {
  const access = await getUserAccess()
  const [items, drafts] = await Promise.all([
    reviewQueue(),
    access.library.canPublish ? listDrafts() : Promise.resolve([]),
  ])
  const names = await displayNames(items.map(i => i.owner_clerk_id))
  const today = todayInNewYork()

  // What blocks each draft once the review date is added.
  const blocker = (body: string): string | undefined => {
    const r = checkEntryRules(stampReviewed(body, today))
    if (r.ok) return undefined
    return onlyNeedsReviewDate(r) ? undefined : `Needs editing first. Missing: ${r.problems.join('; ')}.`
  }

  return (
    <div className="space-y-5">
      <div>
        <Link href="/library" className="text-sm text-gray-500 hover:text-[#063456]">← Library</Link>
        <h1 className="text-2xl font-bold text-[#063456] mt-1">Review queue</h1>
        <p className="text-sm text-gray-500">
          {items.length} waiting{access.library.canPublish ? '' : ' · only an admin can publish'}
        </p>
      </div>
      {items.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">Nothing waiting for review.</div>
      ) : (
        <ul className="space-y-3">
          {items.map(i => {
            const w = waited(i.submitted_at)
            return (
              <li key={i.id} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex-1">
                  <Link href={`/library/${i.slug}`} className="font-medium text-[#063456] hover:text-amber-700">{i.title}</Link>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {ITEM_TYPE_LABELS[i.item_type]} · {categoryLabel(i.category)} · by {names[i.owner_clerk_id] ?? 'team member'} · v{i.version_number}
                  </div>
                </div>
                <span className={`text-xs font-medium ${w.old ? 'text-red-600' : 'text-gray-500'}`}>Waiting {w.text}</span>
                {access.library.canPublish && <StatusActions itemId={i.id} actions={['publish', 'send_back']} />}
              </li>
            )
          })}
        </ul>
      )}

      {access.library.canPublish && (
        <section className="space-y-3 pt-4">
          <div>
            <h2 className="text-lg font-semibold text-[#063456]">Drafts waiting on your review</h2>
            <p className="text-sm text-gray-500">
              {drafts.length} draft{drafts.length === 1 ? '' : 's'}. Open each one and check its facts against its sources.
              When it reads right, press Reviewed, publish. That dates it {today}, takes off the draft note and publishes it.
              To change anything first, use Edit on the entry.
            </p>
          </div>
          {drafts.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-gray-500">No drafts.</div>
          ) : (
            <ul className="space-y-3">
              {drafts.map(d => (
                <li key={d.id} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-3">
                  <div className="flex-1">
                    <Link href={`/library/${d.slug}`} className="font-medium text-[#063456] hover:text-amber-700">{d.title}</Link>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {ITEM_TYPE_LABELS[d.item_type]} · {categoryLabel(d.category)} · v{d.version_number ?? 0}
                    </div>
                  </div>
                  <ReviewPublishButton itemId={d.id} baseVersion={d.version_number ?? 0} today={today}
                    disabledReason={d.version_number ? blocker(d.body_md) : 'This draft has no text yet.'} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
