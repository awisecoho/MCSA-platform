import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublished } from '@/lib/library/repo'
import { categoryLabel, ITEM_TYPE_LABELS } from '@/lib/library/categories'
import MarkdownPreview from '@/components/library/MarkdownPreview'
import ReferenceNotice from '@/components/reference/ReferenceNotice'

export default async function ReferenceEntryPage({ params }: { params: { slug: string } }) {
  const entry = await getPublished(params.slug)
  if (!entry) notFound()
  const { item, body } = entry
  return (
    <article className="space-y-4">
      <Link href="/reference" className="text-sm text-gray-500 hover:text-[#07061f]">Back to the reference library</Link>
      <div>
        <h1 className="text-2xl font-bold text-[#07061f]">{item.title}</h1>
        {item.summary && <p className="text-gray-600 mt-1">{item.summary}</p>}
        <p className="text-xs text-gray-400 mt-1">
          {categoryLabel(item.category)} · {ITEM_TYPE_LABELS[item.item_type]}
          {item.published_at && <> · Published {new Date(item.published_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}</>}
        </p>
      </div>
      <ReferenceNotice />
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <MarkdownPreview body={body} />
      </div>
    </article>
  )
}
