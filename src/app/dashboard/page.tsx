'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import { BookOpen, CheckCircle, ArrowRight, Clock, Loader2, Award } from 'lucide-react'

export default function Dashboard() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [dataLoaded, setDataLoaded] = useState(false)
  const [certificates, setCertificates] = useState<any[]>([])

  useEffect(() => {
    if (!isLoaded) return
    if (!user) { router.replace('/sign-in'); return }

    // Fetch enrollment data from API
    Promise.all([
      fetch('/api/enrollments/all').then(r => r.json()).catch(() => ({ enrollments: [] })),
      fetch('/api/certificates/mine').then(r => r.json()).catch(() => ({ certificates: [] })),
    ]).then(([enrData, certData]) => {
      setEnrollments(enrData.enrollments || [])
      setCertificates(certData.certificates || [])
      setDataLoaded(true)
    })
  }, [isLoaded, user, router])

  if (!isLoaded || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
      </div>
    )
  }

  const firstName = user.firstName || user.lastName || user.emailAddresses?.[0]?.emailAddress?.split('@')[0] || 'there'
  const inProgress = enrollments.filter(e => e.progress_percent > 0 && e.progress_percent < 100)
  const completed = enrollments.filter(e => e.progress_percent >= 100)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#063456]">Welcome back, {firstName}</h1>
          <p className="text-gray-500 mt-1">Your Fleet Resource Center member dashboard</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { icon: BookOpen, color: 'bg-blue-100 text-blue-600', value: enrollments.length, label: 'Courses enrolled' },
            { icon: Clock,     color: 'bg-amber-100 text-amber-600', value: inProgress.length, label: 'In progress' },
            { icon: CheckCircle, color: 'bg-emerald-100 text-emerald-600', value: completed.length, label: 'Courses completed' },
          ].map(({ icon: Icon, color, value, label }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color.split(' ')[0]}`}>
                  <Icon className={`w-5 h-5 ${color.split(' ')[1]}`} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#063456]">{value}</div>
                  <div className="text-xs text-gray-500">{label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── TRAINING ──────────────────────────────────────────────────── */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-gray-400" />
              <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">Training</h2>
            </div>
            <Link href="/training" className="text-xs text-amber-600 font-medium hover:underline">
              Browse all courses →
            </Link>
          </div>

          {!dataLoaded ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-gray-300" />
            </div>
          ) : enrollments.length > 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              {enrollments.map((e: any) => (
                <Link key={e.id} href={`/training/${e.slug}`}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors group">
                  <span className="font-mono text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded flex-shrink-0">
                    {e.course_code}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 truncate text-sm">{e.title}</div>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex-1 bg-gray-200 rounded-full h-1.5 max-w-36">
                        <div className="bg-amber-400 h-1.5 rounded-full" style={{ width: `${e.progress_percent}%` }} />
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0">{e.progress_percent}%</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-300 flex-shrink-0 group-hover:text-amber-500 transition-colors" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* Get started guidance */}
              <div className="bg-gradient-to-r from-[#063456] to-[#04223a] px-6 py-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-white font-semibold mb-1">Start with MCSA-101 — Introduction to Municipal Claims</p>
                  <p className="text-gray-400 text-sm">4 modules · 1.5h · The foundation for everything that follows</p>
                </div>
                <Link href="/training/mcsa-101-introduction"
                  className="flex-shrink-0 bg-amber-400 text-[#063456] font-semibold px-5 py-2.5 rounded-lg hover:bg-amber-300 transition-colors text-sm whitespace-nowrap">
                  Begin Course →
                </Link>
              </div>
              <div className="divide-y divide-gray-100">
                {[
                  { code: 'MCSA-102', title: 'Vehicle Classification System', time: '2.0h', slug: 'mcsa-102-vehicle-classification' },
                  { code: 'MCSA-107', title: 'Police & Law Enforcement Vehicles', time: '2.0h', slug: 'mcsa-107-police-vehicles' },
                  { code: 'MCSA-109', title: 'Fire Apparatus Claims', time: '2.5h', slug: 'mcsa-109-fire-apparatus' },
                ].map(c => (
                  <Link key={c.slug} href={`/training/${c.slug}`}
                    className="flex items-center gap-4 px-6 py-3.5 hover:bg-gray-50 transition-colors group">
                    <span className="font-mono text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded flex-shrink-0">{c.code}</span>
                    <span className="text-sm text-gray-700 flex-1">{c.title}</span>
                    <span className="text-xs text-gray-400 flex-shrink-0">{c.time}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-300 flex-shrink-0 group-hover:text-amber-500 transition-colors" />
                  </Link>
                ))}
              </div>
              <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 text-center">
                <Link href="/training" className="text-xs text-amber-600 font-medium hover:underline">
                  View all courses →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* ── CERTIFICATES OF COMPLETION ──────────────────────────────── */}
        {certificates.length > 0 && (
          <div className="mb-8 bg-white rounded-xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <h2 className="font-semibold text-[#063456]">Certificates of completion</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {certificates.map((c: any) => (
                <Link key={c.certificate_number} href={`/certificates/${c.certificate_number}`}
                  className="flex items-center gap-4 px-6 py-3.5 hover:bg-gray-50 transition-colors group">
                  <span className="text-sm text-gray-700 flex-1">{c.course_title}</span>
                  <span className="text-xs text-gray-400 flex-shrink-0">{new Date(c.issued_at).toLocaleDateString()}</span>
                  <span className="font-mono text-xs text-gray-500 flex-shrink-0">{c.certificate_number}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-300 flex-shrink-0 group-hover:text-amber-500 transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Quick links */}
        <div className="border-t border-gray-200 pt-6 flex flex-wrap gap-4 text-sm">
          <Link href="/resources" className="text-gray-500 hover:text-amber-600 transition-colors">Resource Library</Link>
          <Link href="/training" className="text-gray-500 hover:text-amber-600 transition-colors">All Courses</Link>
          <Link href="/reference" className="text-gray-500 hover:text-amber-600 transition-colors">Reference Library</Link>
        </div>

      </div>
      <Footer />
    </div>
  )
}
