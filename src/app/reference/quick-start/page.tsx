import Link from 'next/link'
import { LIBRARY_CATEGORIES } from '@/lib/library/categories'

export const metadata = { title: 'Pre-inspection quick start · Fleet Resource Center' }

export default function QuickStartListPage() {
  return (
    <div className="space-y-5">
      <div>
        <Link href="/reference" className="text-sm text-gray-500 hover:text-[#063456]">Back to the reference library</Link>
        <h1 className="text-2xl font-bold text-[#063456] mt-1">Pre-inspection quick start</h1>
        <p className="text-sm text-gray-500">Pick the vehicle type you are about to inspect.</p>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {LIBRARY_CATEGORIES.map(c => (
          <li key={c.slug}>
            <Link href={`/reference/quick-start/${c.slug}`} className="block bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-amber-400 text-[#063456] font-medium">
              {c.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
