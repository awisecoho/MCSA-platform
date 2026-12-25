import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      <div className="bg-navy-900 pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">Privacy Policy</span>
          </div>
          <h1 className="text-4xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>Privacy Policy</h1>
          <p className="text-slate-400 mt-2 text-sm">Last updated: December 23, 2026</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 md:p-12 prose-mcsa">
          <h2>Information We Collect</h2>
          <p>When you create a Fleet Resource Center account, we collect your name, email address, and optionally your organization and job title.</p>
          <p>We collect information about your course progress, completed modules, and assessment results. This data is used to track your learning progress.</p>

          <h2>How We Use Your Information</h2>
          <p>We use the information we collect to operate the Fleet Resource Center platform, deliver training content, send account and transactional communications, and improve our services. We do not sell your personal information to third parties.</p>

          <h2>Data Storage and Security</h2>
          <p>Your account and course data are stored in a Neon Postgres database, and files uploaded to the reference library are stored in Neon storage. Data is sent over encrypted connections. We implement appropriate technical and organizational measures to protect your information.</p>

          <h2>Service Providers</h2>
          <p>We use a small number of providers to run the platform. Each one receives only what it needs to do its job:</p>
          <ul>
            <li><strong>Clerk</strong> handles sign-in and account management, and stores your name, email address, and login details.</li>
            <li><strong>Neon</strong> hosts our database and file storage.</li>
            <li><strong>Vercel</strong> hosts the website and processes standard request information, such as IP addresses, to serve pages.</li>
            <li><strong>Sentry</strong>, when error monitoring is turned on, receives reports of errors in the site. We configure it not to send personal information, to remove web address details, and to mask all text and form entries in error recordings.</li>
          </ul>

          <h2>Cookies</h2>
          <p>We use essential cookies, set by Clerk, to keep you signed in. We do not use tracking or advertising cookies.</p>

          <h2>Communications</h2>
          <p>We send account emails, such as sign-in and verification messages, through Clerk. Any optional or marketing email we send will include an unsubscribe link.</p>

          <h2>Your Rights</h2>
          <p>You may request access to, correction of, or deletion of your personal data at any time by contacting us at <a href="mailto:privacy@municipalclaims.org" className="text-navy-700">privacy@municipalclaims.org</a>. Account deletion will permanently remove your profile and enrollment history.</p>

          <h2>Contact</h2>
          <p>For privacy-related questions, contact us at <a href="mailto:privacy@municipalclaims.org" className="text-navy-700">privacy@municipalclaims.org</a>.</p>
        </div>
      </div>
      <Footer />
    </div>
  )
}
