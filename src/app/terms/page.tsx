import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      <div className="bg-navy-900 pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">Terms of Use</span>
          </div>
          <h1 className="text-4xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>Terms of Use</h1>
          <p className="text-slate-400 mt-2 text-sm">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 md:p-12 prose-mcsa">
          <h2>Acceptance of Terms</h2>
          <p>By accessing or using the Fleet Resource Center platform at municipalclaims.org, you agree to be bound by these Terms of Use. If you do not agree, do not use the platform.</p>

          <h2>Accounts and Access</h2>
          <p>A Fleet Resource Center account gives you access to training courses and resources. Your account is personal and non-transferable. You may not share your account credentials.</p>

          <h2>Intellectual Property</h2>
          <p>All Fleet Resource Center content — including course materials, SOPs, matrices, standards documents, and the Fleet Resource Center name and logo — is the intellectual property of the Fleet Resource Center. You may not reproduce, distribute, or create derivative works from Fleet Resource Center content without written permission.</p>

          <h2>Disclaimer</h2>
          <p>Fleet Resource Center training and standards are provided for educational purposes. Nothing in Fleet Resource Center materials constitutes legal, regulatory, or professional advice. Fleet Resource Center does not guarantee specific outcomes from applying its standards. Users are responsible for compliance with applicable laws and regulations in their jurisdiction.</p>

          <h2>Limitation of Liability</h2>
          <p>To the maximum extent permitted by law, Fleet Resource Center shall not be liable for indirect, incidental, or consequential damages arising from use of the platform or its content.</p>

          <h2>Changes to Terms</h2>
          <p>Fleet Resource Center may update these Terms at any time. Continued use of the platform after changes constitutes acceptance of the updated Terms. Material changes will be communicated by email to account holders.</p>

          <h2>Contact</h2>
          <p>Questions about these Terms? Contact us at <a href="mailto:info@municipalclaims.org" className="text-navy-700">info@municipalclaims.org</a>.</p>
        </div>
      </div>
      <Footer />
    </div>
  )
}
