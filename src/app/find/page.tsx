import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import { BookOpen, FileText, ArrowRight, ExternalLink, Tag, Wrench, ClipboardCheck } from 'lucide-react'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import UnitTypeSearch from '@/components/reference/UnitTypeSearch'
import { sql } from '@/lib/db'
import { allPublished } from '@/lib/library/repo'
import { categoryLabel } from '@/lib/library/categories'
import { isHiddenCourse } from '@/lib/hidden-courses'
import { GENERAL_COURSES, UNIT_TYPES, mentionsUnitType, searchUnitTypes, sourcesFor, unitTypeBySlug, type UnitType } from '@/lib/reference/unit-types'
import { FACT_KIND_LABELS, groupFacts, modelLine, withBuilderTerms } from '@/lib/reference/unit-facts'
import { DRAFT_FACTS } from '@/lib/reference/unit-facts-data'
import { publishedFactsFor } from '@/lib/reference/unit-facts-repo'
import { RESOURCE_KIND_LABELS, groupComponents, withMakerTerms } from '@/lib/reference/unit-components'
import { DRAFT_COMPONENTS } from '@/lib/reference/unit-components-data'
import { publishedComponentsFor } from '@/lib/reference/unit-components-repo'

/** Unit types searchable by builders and component makers too, so "demers" finds ambulances and "viking" finds plow trucks. */
const SEARCH_TYPES = withMakerTerms(withBuilderTerms(UNIT_TYPES, DRAFT_FACTS), DRAFT_COMPONENTS)

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Find a unit type · Fleet Resource Center' }

interface CourseRow { slug: string; course_code: string; title: string; description: string | null }

async function coursesFor(slugs: string[]): Promise<CourseRow[]> {
  const wanted = slugs.filter(s => !isHiddenCourse(s))
  if (wanted.length === 0) return []
  const rows = (await sql`
    SELECT slug, course_code, title, description FROM mcsa_courses
     WHERE is_published = true AND slug = ANY(${wanted})
  `) as CourseRow[]
  return wanted.map(s => rows.find(r => r.slug === s)).filter((r): r is CourseRow => !!r)
}

function UnitTypeList({ types }: { types: UnitType[] }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {types.map(t => (
        <li key={t.slug}>
          <Link href={`/find?type=${t.slug}`} className="block bg-white border border-gray-200 rounded-lg px-4 py-3 hover:border-amber-300">
            <span className="font-medium text-gray-900">{t.label}</span>
            <span className="block text-xs text-gray-500">{categoryLabel(t.category)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

async function UnitTypeResults({ type, signedIn }: { type: UnitType; signedIn: boolean }) {
  const [published, ownCourses, generalCourses, facts, components] = await Promise.all([
    allPublished(),
    coursesFor(type.courses),
    coursesFor(GENERAL_COURSES.filter(s => !type.courses.includes(s))),
    publishedFactsFor(type.slug),
    publishedComponentsFor(type.slug),
  ])
  const factGroups = groupFacts(facts, type.slug)
  const componentGroups = groupComponents(components, type.slug)
  const entries = published.filter(e => e.category === type.category || mentionsUnitType(e, type))
  const signInHref = `/sign-in?redirect_url=${encodeURIComponent(`/find?type=${type.slug}`)}`
  const lookups = sourcesFor(type)
  const checklistHref = `/find/checklist?type=${type.slug}`

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-gray-500">{categoryLabel(type.category)}</p>
        <h1 className="text-3xl font-bold text-[#063456]">{type.label}</h1>
      </div>

      <Link
        href={signedIn ? checklistHref : `/sign-in?redirect_url=${encodeURIComponent(checklistHref)}`}
        className="flex items-center justify-between gap-3 bg-[#063456] text-white rounded-xl px-5 py-4 hover:bg-[#0a4773]"
      >
        <span className="flex items-center gap-3">
          <ClipboardCheck className="w-6 h-6 text-amber-400" />
          <span>
            <span className="block font-semibold">On-site checklist</span>
            <span className="block text-sm text-gray-200">Plates, each part in inspection order, required checks and recalls, with sources. Prints on paper.{signedIn ? '' : ' Sign in free to open it.'}</span>
          </span>
        </span>
        <ArrowRight className="w-5 h-5 shrink-0" />
      </Link>

      <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-[#063456]"><FileText className="w-5 h-5 text-amber-600" /> Data sources</h2>
        {entries.length === 0 ? (
          <p className="text-sm text-gray-500">No library entries are published for this unit type yet.</p>
        ) : !signedIn ? (
          <p className="text-sm text-gray-700">
            {entries.length} library {entries.length === 1 ? 'entry covers' : 'entries cover'} this unit type, each with its sources and the date they were checked.{' '}
            <Link href={signInHref} className="text-amber-700 font-medium hover:underline">Sign in free to read them</Link>.
          </p>
        ) : (
          <>
            <ul className="space-y-2">
              {entries.map(e => (
                <li key={e.slug}>
                  <Link href={`/reference/${e.slug}`} className="font-medium text-amber-700 hover:underline">{e.title}</Link>
                  {e.summary && <p className="text-sm text-gray-600">{e.summary}</p>}
                </li>
              ))}
            </ul>
            <Link href={`/reference/quick-start/${type.category}`} className="inline-flex items-center gap-1 text-sm font-medium text-[#063456] hover:underline">
              Pre-inspection quick start for {categoryLabel(type.category).toLowerCase()} <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        )}
      </section>

      <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-[#063456]"><Tag className="w-5 h-5 text-amber-600" /> What to look for on this unit</h2>
        {facts.length === 0 ? (
          <p className="text-sm text-gray-500">No builder or model facts are published for this unit type yet.</p>
        ) : !signedIn ? (
          <p className="text-sm text-gray-700">
            {facts.length} {facts.length === 1 ? 'fact covers' : 'facts cover'} tag and plate locations, build specs, required checks and recalls, each with its public source.{' '}
            <Link href={signInHref} className="text-amber-700 font-medium hover:underline">Sign in free to read them</Link>.
          </p>
        ) : (
          <div className="space-y-4">
            {factGroups.map(g => (
              <div key={g.heading}>
                <h3 className="text-sm font-semibold text-gray-800">{g.heading}</h3>
                <ul className="mt-1 space-y-2">
                  {g.facts.map(f => {
                    const model = modelLine(f)
                    return (
                      <li key={f.slug} className="text-sm">
                        <span className="text-xs text-gray-500">{FACT_KIND_LABELS[f.kind]}{model ? ` · ${model}` : ''}</span>
                        <p className="text-gray-800">{f.fact}</p>
                        <p className="text-xs text-gray-500">
                          <a href={f.source_url} target="_blank" rel="noopener noreferrer" className="text-amber-700 hover:underline">{f.source_label}</a>
                          {f.source_date ? ` (${f.source_date})` : ''} · checked {f.checked_on}
                        </p>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
            <p className="text-xs text-gray-500">Each fact comes from the public source shown. Confirm it on the unit itself.</p>
          </div>
        )}
      </section>

      <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-[#063456]"><Wrench className="w-5 h-5 text-amber-600" /> Components and makers</h2>
        {components.length === 0 ? (
          <p className="text-sm text-gray-500">No component makers are published for this unit type yet.</p>
        ) : !signedIn ? (
          <p className="text-sm text-gray-700">
            {components.length} maker {components.length === 1 ? 'document covers' : 'documents cover'} the parts of this unit: manuals, parts lists and spec guides, each with its link.{' '}
            <Link href={signInHref} className="text-amber-700 font-medium hover:underline">Sign in free to read them</Link>.
          </p>
        ) : (
          <div className="space-y-4">
            {componentGroups.map(g => (
              <div key={g.component}>
                <h3 className="text-sm font-semibold text-gray-800">
                  {g.component}{g.makers.length > 0 ? <span className="font-normal text-gray-500"> · {g.makers.join(', ')}</span> : null}
                </h3>
                {g.rows.length === 0 ? (
                  <p className="text-xs text-gray-400">No maker documents published for this part yet.</p>
                ) : (
                  <ul className="mt-1 space-y-2">
                    {g.rows.map(c => (
                      <li key={c.slug} className="text-sm">
                        <a href={c.source_url} target="_blank" rel="noopener noreferrer" className="text-amber-700 hover:underline">{c.title}</a>
                        <span className="text-xs text-gray-500"> · {RESOURCE_KIND_LABELS[c.resource_kind]}{c.models ? ` · ${c.models}` : ''}{c.source_date ? ` · ${c.source_date}` : ''}</span>
                        {c.note && <p className="text-gray-700">{c.note}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            <p className="text-xs text-gray-500">Makers are listed by name, not ranked. Each link goes to the maker&apos;s document or a public copy of it. Confirm part numbers against the unit&apos;s own plates.</p>
          </div>
        )}
      </section>

      {lookups.length > 0 && (
        <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#063456]"><ExternalLink className="w-5 h-5 text-amber-600" /> Public lookups and standards</h2>
          <ul className="space-y-2">
            {lookups.map(s => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-amber-700 hover:underline">{s.label}</a>
                <p className="text-sm text-gray-600">{s.note}</p>
              </li>
            ))}
          </ul>
          <p className="text-xs text-gray-500">These open the agency&apos;s or publisher&apos;s own site. Links were checked on December 24, 2026.</p>
        </section>
      )}

      <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-[#063456]"><BookOpen className="w-5 h-5 text-amber-600" /> Training</h2>
        {ownCourses.length === 0 ? (
          <p className="text-sm text-gray-500">No course is built for this unit type yet.</p>
        ) : (
          <ul className="space-y-2">
            {ownCourses.map(c => (
              <li key={c.slug}>
                <Link href={`/training/${c.slug}`} className="font-medium text-amber-700 hover:underline">{c.course_code}: {c.title}</Link>
                {c.description && <p className="text-sm text-gray-600">{c.description}</p>}
              </li>
            ))}
          </ul>
        )}
        {generalCourses.length > 0 && (
          <div className="pt-2 border-t border-gray-100">
            <p className="text-sm text-gray-500 mb-1">For every unit type</p>
            <ul className="space-y-1">
              {generalCourses.map(c => (
                <li key={c.slug}>
                  <Link href={`/training/${c.slug}`} className="text-sm text-amber-700 hover:underline">{c.course_code}: {c.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}

/** Unit type search: takes a search like "plow truck" to its data sources and training. */
export default async function FindPage({ searchParams }: { searchParams: { unit?: string | string[]; type?: string | string[] } }) {
  const text = typeof searchParams.unit === 'string' ? searchParams.unit.slice(0, 100) : ''
  const picked = typeof searchParams.type === 'string' ? unitTypeBySlug(searchParams.type) : undefined
  const matches = picked ? [picked] : searchUnitTypes(text, SEARCH_TYPES)
  const { userId } = await auth()

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navigation />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <UnitTypeSearch defaultValue={picked ? picked.label : text} />

        {matches.length === 1 ? (
          <UnitTypeResults type={matches[0]} signedIn={!!userId} />
        ) : matches.length > 1 ? (
          <section className="space-y-3">
            <h1 className="text-xl font-semibold text-[#063456]">Which unit type do you mean?</h1>
            <UnitTypeList types={matches} />
          </section>
        ) : (
          <section className="space-y-3">
            <h1 className="text-xl font-semibold text-[#063456]">
              {text ? `No unit type matches “${text}”` : 'Pick a unit type'}
            </h1>
            {text && <p className="text-sm text-gray-600">Try another name for it, or pick from the list.</p>}
            <UnitTypeList types={UNIT_TYPES} />
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
