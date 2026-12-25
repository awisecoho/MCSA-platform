import Link from 'next/link'
import { redirect } from 'next/navigation'
import Navigation from '@/components/layout/Navigation'
import { getUserAccess } from '@/lib/auth'
import { listClientLinks, type ClientLink } from '@/lib/client-links/repo'
import { allPublished } from '@/lib/library/repo'
import { CLIENT_SAMPLE_TAG } from '@/lib/sample-contact'
import { isMissingTable } from '@/lib/training/certificates'
import ClientLinksManager from './ClientLinksManager'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Client sample links · Fleet Resource Center Admin' }

/** Admin only. Make, copy and turn off the private links to the client sample page. */
export default async function ClientLinksPage() {
  const access = await getUserAccess()
  if (!access.userId) redirect('/sign-in?redirect_url=/admin/client-links')
  if (access.role !== 'admin') redirect('/dashboard')

  let links: ClientLink[] = []
  let tableMissing = false
  try {
    links = await listClientLinks()
  } catch (err) {
    if (!isMissingTable(err)) throw err
    tableMissing = true
  }
  const published = await allPublished()
  const sampleCount = published.filter(e => e.tags.some(t => t.toLowerCase() === CLIENT_SAMPLE_TAG)).length

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#063456]">Client sample links</h1>
          <p className="text-sm text-gray-500">
            Each client gets their own link to the <Link href="/sample" className="text-amber-700 hover:underline">client sample page</Link>.
            Anyone without a working link sees only your contact details. You can turn off one link without affecting the others.
          </p>
          <p className="text-sm text-gray-500 mt-1">
            The sample shows the library index and {sampleCount === 0 ? 'no full entries yet' : `${sampleCount} full ${sampleCount === 1 ? 'entry' : 'entries'}`}.
            To show an entry in full, publish it with the tag <code className="text-xs bg-gray-100 px-1 rounded">{CLIENT_SAMPLE_TAG}</code>.
          </p>
        </div>
        {tableMissing ? (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 text-sm rounded-xl p-4">
            The client links table hasn&apos;t been created yet, so no links can be made. It is created by migration
            0004_client_links.
          </div>
        ) : (
          <ClientLinksManager initialLinks={links} />
        )}
      </main>
    </div>
  )
}
