import Link from 'next/link'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import MarkdownPreview from '@/components/library/MarkdownPreview'
import ReferenceNotice from '@/components/reference/ReferenceNotice'
import { allPublished } from '@/lib/library/repo'
import { buildIndex } from '@/lib/reference/index-builder'
import { SAMPLE_CONTACT, CLIENT_SAMPLE_TAG } from '@/lib/sample-contact'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Reference library sample · MCSA' }

/**
 * Public sample for prospective clients: the index of published titles and
 * the full text of the entries tagged client-sample. Nothing else is shown.
 */
export default async function SamplePage() {
  const published = await allPublished()
  const index = buildIndex(published)
  const samples = published.filter(e => e.tags.some(t => t.toLowerCase() === CLIENT_SAMPLE_TAG))
  const { company, person, email, phone } = SAMPLE_CONTACT

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navigation />
      <div className="bg-[#07061f] text-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Appraiser reference library</h1>
          <p className="text-gray-300 max-w-2xl">
            Pre-inspection briefings and references for specialty vehicles, kept by {company}. Below is the
            current index and a few sample entries.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ReferenceNotice />

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#07061f]">What is in the library</h2>
          {index.total === 0 ? (
            <p className="text-sm text-gray-500">Entries are being prepared.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {index.byCategory.map(g => (
                <div key={g.key} className="bg-white border border-gray-200 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900">{g.label}</h3>
                  <ul className="mt-1 text-sm text-gray-700 space-y-0.5">{g.entries.map(e => <li key={e.slug}>{e.title}</li>)}</ul>
                </div>
              ))}
            </div>
          )}
        </section>

        {samples.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-[#07061f]">Sample entries</h2>
            {samples.map(e => (
              <article key={e.slug} className="bg-white border border-gray-200 rounded-xl p-5">
                <h3 className="text-lg font-semibold text-[#07061f] mb-2">{e.title}</h3>
                <MarkdownPreview body={e.body_md} />
              </article>
            ))}
          </section>
        )}

        <section className="bg-white border border-amber-200 rounded-xl p-5">
          <h2 className="text-lg font-semibold text-[#07061f]">Talk to us</h2>
          <p className="text-sm text-gray-700 mt-1">{person}, {company}</p>
          {email && <p className="text-sm"><a href={`mailto:${email}`} className="text-amber-700 hover:underline">{email}</a></p>}
          {phone && <p className="text-sm"><a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="text-amber-700 hover:underline">{phone}</a></p>}
          {!email && !phone && <p className="text-sm"><Link href="/contact" className="text-amber-700 hover:underline">Contact us</Link></p>}
        </section>
      </main>
      <Footer />
    </div>
  )
}
