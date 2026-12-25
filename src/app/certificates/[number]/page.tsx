import Link from 'next/link'
import { auth } from '@clerk/nextjs/server'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import PrintButton from '@/components/training/PrintButton'
import { certificateByNumber } from '@/lib/training/records'
import { CERTIFICATE_NUMBER_PATTERN, isMissingTable, normalizeCertificateNumber } from '@/lib/training/certificates'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Certificate of completion · Fleet Resource Center' }

async function lookup(number: string) {
  if (!CERTIFICATE_NUMBER_PATTERN.test(number)) return null
  try { return await certificateByNumber(number) } catch (err) { if (isMissingTable(err)) return null; throw err }
}

/** Public check page. It doubles as the printable certificate for its owner. */
export default async function CertificatePage({ params }: { params: { number: string } }) {
  const number = normalizeCertificateNumber(decodeURIComponent(params.number))
  const [cert, { userId }] = await Promise.all([lookup(number), auth()])
  const valid = cert && !cert.revoked_at
  const isOwner = cert && userId === cert.clerk_id

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="print:hidden"><Navigation /></div>
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10 space-y-4">
        {!cert ? (
          <div className="bg-white border border-gray-200 rounded-xl p-6 text-center space-y-2">
            <h1 className="text-xl font-semibold text-[#063456]">No certificate found</h1>
            <p className="text-sm text-gray-600">There is no certificate of completion with the number {number}.</p>
            <Link href="/certificates" className="text-sm text-amber-700 hover:underline">Check another number</Link>
          </div>
        ) : (
          <>
            <div className={`rounded-lg px-4 py-2 text-sm print:hidden ${valid ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
              {valid ? 'This certificate of completion is valid.' : 'This certificate of completion has been withdrawn.'}
            </div>
            <div className="bg-white border-4 border-double border-[#063456] rounded-xl p-10 text-center space-y-4">
              <p className="text-xs tracking-widest uppercase text-gray-500">Fleet Resource Center</p>
              <h1 className="text-3xl font-bold text-[#063456]">Certificate of Completion</h1>
              <p className="text-gray-600">This is to confirm that</p>
              <p className="text-2xl font-semibold text-[#063456]">{cert.recipient_name}</p>
              <p className="text-gray-600">completed the course</p>
              <p className="text-xl font-semibold text-[#063456]">{cert.course_title}</p>
              <p className="text-gray-600">on {new Date(cert.issued_at).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'America/New_York' })}</p>
              <p className="text-sm text-gray-700 pt-4">Issued by Andy Wise, Legacy Claims Services</p>
              <p className="text-xs text-gray-500">Certificate number {cert.certificate_number}</p>
              <p className="text-xs text-gray-400">Check it at /certificates on the Fleet Resource Center website.</p>
            </div>
            {isOwner && valid && <div className="text-center print:hidden"><PrintButton /></div>}
          </>
        )}
      </main>
      <div className="print:hidden"><Footer /></div>
    </div>
  )
}
