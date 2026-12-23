import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'

export const dynamic = 'force-dynamic'

/** The reference library is for signed-in readers. */
export default async function ReferenceLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in?redirect_url=/reference')
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navigation />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">{children}</main>
      <Footer />
    </div>
  )
}
