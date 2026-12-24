import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Pencil } from 'lucide-react'
import { getUserAccess } from '@/lib/auth'
import { getItem, listVersions } from '@/lib/library/repo'
import { displayNames } from '@/lib/library/people'
import { availableActions } from '@/lib/library/workflow'
import { categoryLabel, ITEM_TYPE_LABELS, JURISDICTIONS } from '@/lib/library/categories'
import StatusBadge from '@/components/library/StatusBadge'
import StatusActions from '@/components/library/StatusActions'
import MarkdownPreview from '@/components/library/MarkdownPreview'
import FileList from '@/components/library/FileList'
import FileUploader from '@/components/library/FileUploader'
import VersionHistory from '@/components/library/VersionHistory'
import DeleteItemButton from '@/components/library/DeleteItemButton'
import EntryRulesPanel from '@/components/library/EntryRulesPanel'
import ReviewPublishButton from '@/components/library/ReviewPublishButton'
import { checkEntryRules, onlyNeedsReviewDate, stampReviewed, todayInNewYork } from '@/lib/library/entry-rules'

export default async function ItemPage({ params }: { params: { slug: string } }) {
  const [access, detail] = await Promise.all([getUserAccess(), getItem(params.slug)])
  if (!detail) notFound()
  const { item, version, files } = detail
  const versions = await listVersions(item.id)
  const names = await displayNames([item.owner_clerk_id, ...versions.map(v => v.created_by)])
  const actions = availableActions(item.status, access.library)
  const editable = access.library.canEdit && item.status !== 'archived'
  const today = todayInNewYork()
  const reviewable = access.library.canPublish && version !== null && (item.status === 'draft' || item.status === 'in_review')
  const afterReview = reviewable ? checkEntryRules(stampReviewed(version!.body_md, today)) : null

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-5">
        <div>
          <Link href="/library" className="text-sm text-gray-500 hover:text-[#063456]">← Library</Link>
          <div className="flex flex-wrap items-start justify-between gap-3 mt-1">
            <h1 className="text-2xl font-bold text-[#063456]">{item.title}</h1>
            {editable && (
              <Link href={`/library/${item.slug}/edit`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50">
                <Pencil className="w-3.5 h-3.5" /> Edit
              </Link>
            )}
          </div>
          {item.summary && <p className="text-gray-600 mt-1">{item.summary}</p>}
        </div>

        {item.status === 'draft' && item.review_note && (
          <div className="border border-amber-200 bg-amber-50 rounded-lg p-3 text-sm text-amber-900">
            <span className="font-semibold">Sent back:</span> {item.review_note}
          </div>
        )}
        {item.status === 'published' && editable && (
          <p className="text-xs text-gray-500">This item is published. Edits go live immediately and are recorded in the history.</p>
        )}

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <MarkdownPreview body={version?.body_md ?? ''} />
        </div>

        <section className="space-y-2">
          <h2 className="font-semibold text-gray-900">Files</h2>
          <FileList files={files} />
          {editable && <FileUploader itemId={item.id} />}
        </section>
      </div>

      <aside className="space-y-5">
        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3 text-sm">
          <div className="flex items-center justify-between"><span className="text-gray-500">Status</span><StatusBadge status={item.status} /></div>
          <Row k="Type" v={ITEM_TYPE_LABELS[item.item_type]} />
          <Row k="Category" v={categoryLabel(item.category)} />
          <Row k="State" v={JURISDICTIONS.find(j => j.code === item.jurisdiction)?.label ?? item.jurisdiction} />
          <Row k="Owner" v={names[item.owner_clerk_id] ?? '—'} />
          <Row k="Version" v={version ? `v${version.version_number}` : '—'} />
          {item.published_at && <Row k="Published" v={new Date(item.published_at).toLocaleDateString()} />}
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {item.tags.map(t => (
                <Link key={t} href={`/library?tag=${encodeURIComponent(t)}`} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full hover:bg-gray-200">{t}</Link>
              ))}
            </div>
          )}
          <div className="pt-2 border-t border-gray-100"><StatusActions itemId={item.id} actions={actions} /></div>
        </div>

        {item.status !== 'archived' && item.status !== 'published' && (
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <EntryRulesPanel body={version?.body_md ?? ''} />
            {reviewable && afterReview && (
              <div className="pt-3 mt-3 border-t border-gray-100 space-y-2">
                <p className="text-xs text-gray-500">Read it through? This dates it {today}, takes off the draft note and publishes it.</p>
                <ReviewPublishButton itemId={item.id} baseVersion={version!.version_number} today={today}
                  disabledReason={afterReview.ok || onlyNeedsReviewDate(afterReview) ? undefined : `Needs editing first. Missing: ${afterReview.problems.join('; ')}.`} />
              </div>
            )}
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <h2 className="font-semibold text-gray-900 mb-3 text-sm">History</h2>
          <VersionHistory itemId={item.id} current={version?.version_number ?? null} canRestore={access.library.canPublish} names={names} />
        </div>

        {access.library.canDelete && <DeleteItemButton itemId={item.id} title={item.title} />}
      </aside>
    </div>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex items-center justify-between gap-3"><span className="text-gray-500">{k}</span><span className="text-gray-900 text-right">{v}</span></div>
}
