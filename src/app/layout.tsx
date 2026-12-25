import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

export const metadata: Metadata = {
  title: 'Fleet Resource Center',
  description: 'The national standard for municipal property and equipment claims handling. A national reference library, training and AI assistant for appraisers and adjusters.',
  keywords: 'municipal claims, fire apparatus claims, police vehicle claims, ambulance claims, claims adjuster training, pre-inspection briefings',
  openGraph: {
    title: 'Fleet Resource Center',
    description: 'Setting the standard for how municipal property and equipment claims are handled.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#063456',
          colorTextOnPrimaryBackground: '#ffffff',
        },
      }}
    >
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  )
}
