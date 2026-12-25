import Link from 'next/link'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import MarkdownPreview from '@/components/library/MarkdownPreview'
import ReferenceNotice from '@/components/reference/ReferenceNotice'
import { allPublished } from '@/lib/library/repo'
import { buildIndex } from '@/lib/reference/index-builder'
import { SAMPLE_CONTACT, CLIENT_SAMPLE_TAG } from '@/lib/sample-contact'
import { getUserAccess } from '@/lib/auth'
import { openClientLink } from '@/lib/client-links/repo'
import { isMissingTable } from '@/lib/training/certificates'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Reference library sample · Fleet Resource Center',
  robots: { index: false, follow: false },
  // The page address carries the client's key, so don't pass it on to other sites.
  referrer: 'no-referrer' as const,
}

function ContactCard() {
  const { company, person, email, phone } = SAMPLE_CONTACT
  return (
    <section className="bg-white border border-amber-200 rounded-xl p-5">
      <h2 className="text-lg font-semibold text-[#063456]">Talk to us</h2>
      <p className="text-sm text-gray-700 mt-1">{person}, {company}</p>
      {email && <p className="text-sm"><a href={`mailto:${email}`} className="text-amber-700 hover:underline">{email}</a></p>}
      {phone && <p className="text-sm"><a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="text-amber-700 hover:underline">{phone}</a></p>}
      {!email && !phone && <p className="text-sm"><Link href="/contact" className="text-amber-700 hover:underline">Contact us</Link></p>}
    </section>
  )
}

/** What someone sees without a working client link. */
function LockedSample() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navigation />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-5">
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-2">
          <h1 className="text-xl font-semibold text-[#063456]">This sample is shared by private link</h1>
          <p className="text-sm text-gray-600">
            {SAMPLE_CONTACT.company} sends each client their own link to this page. If your link has stopped working,
            or you would like one, get in touch.
          </p>
        </div>
        <ContactCard />
      </main>
      <Footer />
    </div>
  )
}

/**
 * Sample for clients of LCS: the index of published titles and the full text
 * of the entries tagged client-sample. It opens only with a working client
 * link (?k=...) or for a signed-in admin. Everyone else sees the contact card.
 */
export default async function SamplePage({ searchParams }: { searchParams: { k?: string | string[] } }) {
  const access = await getUserAccess()
  const isAdmin = access.role === 'admin'
  const key = typeof searchParams.k === 'string' ? searchParams.k : ''

  let client: { label: string } | null = null
  if (key && !isAdmin) {
    try {
      client = await openClientLink(key)
    } catch (err) {
      if (!isMissingTable(err)) throw err
    }
  }
  if (!isAdmin && !client) return <LockedSample />

  const published = await allPublished()
  const index = buildIndex(published)
  const samples = published.filter(e => e.tags.some(t => t.toLowerCase() === CLIENT_SAMPLE_TAG))
  const { company } = SAMPLE_CONTACT

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navigation />
      <div className="bg-[#063456] text-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">Appraiser reference library</h1>
          <p className="text-gray-300 max-w-2xl">
            Pre-inspection briefings and references for specialty vehicles, kept by {company}. Below is the
            current index and a few sample entries.
          </p>
          {client && <p className="text-sm text-amber-300 mt-3">Prepared for {client.label}</p>}
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {isAdmin && (
          <p className="text-sm bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-3 py-2">
            You are seeing this as an admin. Clients see it only through their own link, which you make on the{' '}
            <Link href="/admin/client-links" className="underline">client sample links</Link> page.
          </p>
        )}
        <ReferenceNotice />

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#063456]">What is in the library</h2>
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
            <h2 className="text-xl font-semibold text-[#063456]">Sample entries</h2>
            {samples.map(e => (
              <article key={e.slug} className="bg-white border border-gray-200 rounded-xl p-5">
                <h3 className="text-lg font-semibold text-[#063456] mb-2">{e.title}</h3>
                <MarkdownPreview body={e.body_md} />
              </article>
            ))}
          </section>
        )}

        <ContactCard />
      </main>
      <Footer />
    </div>
  )
}
