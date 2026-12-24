import { Search } from 'lucide-react'
import { UNIT_TYPES } from '@/lib/reference/unit-types'

/**
 * Search box for a unit type, such as "plow truck". It is a plain form, so it
 * works without JavaScript and sends the search to /find.
 */
export default function UnitTypeSearch({ defaultValue = '', tone = 'light' }: { defaultValue?: string; tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark'
  return (
    <form action="/find" method="get" role="search" className="flex w-full max-w-xl gap-2">
      <label htmlFor="unit-type-search" className="sr-only">Unit type</label>
      <div className="relative flex-1">
        <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${dark ? 'text-slate-400' : 'text-gray-400'}`} />
        <input
          id="unit-type-search"
          name="unit"
          list="unit-type-options"
          defaultValue={defaultValue}
          placeholder="Search a unit type, like plow truck"
          autoComplete="off"
          className={`w-full rounded-xl pl-9 pr-3 py-3 text-base ${dark
            ? 'bg-white/10 border border-white/20 text-white placeholder:text-slate-400 focus:bg-white/15'
            : 'bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400'}`}
        />
        <datalist id="unit-type-options">
          {UNIT_TYPES.map(t => <option key={t.slug} value={t.label} />)}
        </datalist>
      </div>
      <button type="submit" className={`px-5 py-3 rounded-xl font-semibold ${dark ? 'bg-gold-500 hover:bg-gold-400 text-navy-900' : 'bg-[#063456] hover:bg-[#0a4773] text-white'}`}>
        Search
      </button>
    </form>
  )
}
