import Link from 'next/link'
import { getUserAccess } from '@/lib/auth'
import { reviewQueue } from '@/lib/library/repo'
import { displayNames } from '@/lib/library/people'
import { categoryLabel, ITEM_TYPE_LABELS } from '@/lib/library/categories'
import StatusActions from '@/components/library/StatusActions'

export const metadata = { title: 'Review queue · MCSA Library' }

function waited(iso: string | null): { text: string; old: boolean } {
  if (!iso) return { text: '—', old: false }
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
  return { text: days === 0 ? 'today' : `${days} day${days === 1 ? '' : 's'}`, old: days >= 3 }
}

export default async function ReviewPage() {
  const access = await getUserAccess()
  const items = await reviewQueue()
  const names = await displayNames(items.map(i => i.owner_clerk_id))

  return (
    <div className="space-y-5">
      <div>
        <Link href="/library" className="text-sm text-gray-500 hover:text-[#07061f]">← Library</Link>
        <h1 className="text-2xl font-bold text-[#07061f] mt-1">Review queue</h1>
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
                  <Link href={`/library/${i.slug}`} className="font-medium text-[#07061f] hover:text-amber-700">{i.title}</Link>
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
    </div>
  )
}
