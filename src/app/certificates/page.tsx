import { redirect } from 'next/navigation'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import { normalizeCertificateNumber } from '@/lib/training/certificates'

export const metadata = { title: 'Check a certificate of completion · Fleet Resource Center' }

export default function CertificateLookupPage({ searchParams }: { searchParams: { number?: string } }) {
  if (searchParams.number?.trim()) redirect(`/certificates/${encodeURIComponent(normalizeCertificateNumber(searchParams.number))}`)
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navigation />
      <main className="flex-1 max-w-xl mx-auto w-full px-4 py-12 space-y-4">
        <h1 className="text-2xl font-bold text-[#063456]">Check a certificate of completion</h1>
        <p className="text-sm text-gray-600">Enter the number printed on the certificate, for example MCSA-2026-7K3D-Q9TB.</p>
        <form action="/certificates" className="flex gap-2">
          <input name="number" required placeholder="Certificate number" aria-label="Certificate number"
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-amber-400" />
          <button className="px-4 py-2 rounded-lg bg-[#063456] text-white text-sm font-medium">Check</button>
        </form>
      </main>
      <Footer />
    </div>
  )
}
