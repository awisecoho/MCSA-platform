import Link from 'next/link'
import ItemEditor from '@/components/library/ItemEditor'
import { ENTRY_TEMPLATE } from '@/lib/library/entry-rules'

export const metadata = { title: 'New item · Fleet Resource Center Library' }

export default function NewItemPage() {
  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <Link href="/library" className="text-sm text-gray-500 hover:text-[#063456]">← Library</Link>
        <h1 className="text-2xl font-bold text-[#063456] mt-1">New item</h1>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <ItemEditor initial={{
          title: '', summary: '', item_type: 'guide', category: 'passenger-auto',
          jurisdiction: 'ALL', tags: [], body_md: ENTRY_TEMPLATE,
        }} />
      </div>
    </div>
  )
}
