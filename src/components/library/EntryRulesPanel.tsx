import { CheckCircle2, Circle } from 'lucide-react'
import { checkEntryRules } from '@/lib/library/entry-rules'

/** Shows which entry rules a body meets. Publishing stays blocked until all are met. */
export default function EntryRulesPanel({ body }: { body: string }) {
  const { ok, checks } = checkEntryRules(body)
  return (
    <div className="space-y-2 text-sm">
      <div className="font-semibold text-gray-900">Ready to publish?</div>
      <ul className="space-y-1">
        {checks.map(c => (
          <li key={c.key} className="flex items-start gap-2">
            {c.ok
              ? <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              : <Circle className="w-4 h-4 text-gray-300 mt-0.5 shrink-0" />}
            <span className={c.ok ? 'text-gray-700' : 'text-gray-500'}>{c.label}</span>
          </li>
        ))}
      </ul>
      {!ok && <p className="text-xs text-gray-500">Publish stays blocked until every rule is met.</p>}
    </div>
  )
}
