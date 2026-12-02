import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getUserAccess } from '@/lib/auth'
import { getItem } from '@/lib/library/repo'
import ItemEditor from '@/components/library/ItemEditor'

export default async function EditItemPage({ params }: { params: { slug: string } }) {
  const [access, detail] = await Promise.all([getUserAccess(), getItem(params.slug)])
  if (!detail) notFound()
  const { item, version } = detail
  if (!access.library.canEdit || item.status === 'archived') redirect(`/library/${item.slug}`)

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <Link href={`/library/${item.slug}`} className="text-sm text-gray-500 hover:text-[#07061f]">← {item.title}</Link>
        <h1 className="text-2xl font-bold text-[#07061f] mt-1">Edit</h1>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <ItemEditor initial={{
          id: item.id, version_number: version?.version_number ?? 1, title: item.title, summary: item.summary ?? '',
          item_type: item.item_type, category: item.category, jurisdiction: item.jurisdiction,
          tags: item.tags, body_md: version?.body_md ?? '',
        }} />
      </div>
    </div>
  )
}
