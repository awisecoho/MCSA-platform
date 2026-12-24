'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Award, CheckCircle, XCircle } from 'lucide-react'

interface Question { id: string; prompt: string; choices: string[] }
interface Quiz { version: number; passMark: number; preview: boolean; questions: Question[] }
interface Attempt { quiz_version: number; score_percent: number; passed: boolean }
interface Result { correct: number; total: number; scorePercent: number; passed: boolean; results: { id: string; correct: boolean; explain?: string }[] }
interface Certificate { certificate_number: string }

/** Quiz and certificate of completion for one course. Shown to enrolled learners. */
export default function CourseQuizAndCertificate({ slug, allComplete }: { slug: string; allComplete: boolean }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [last, setLast] = useState<Attempt | null>(null)
  const [cert, setCert] = useState<Certificate | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch(`/api/training/${slug}/quiz`).then(r => (r.ok ? r.json() : { quiz: null })).catch(() => ({ quiz: null })),
      fetch(`/api/training/${slug}/certificate`).then(r => (r.ok ? r.json() : { certificate: null })).catch(() => ({ certificate: null })),
    ]).then(([q, c]) => {
      if (cancelled) return
      setQuiz(q.quiz ?? null)
      setLast(q.lastAttempt ?? null)
      setCert(c.certificate ?? null)
      setLoaded(true)
    })
    return () => { cancelled = true }
  }, [slug])

  const passed = !!quiz && (
    (result?.passed ?? false) ||
    (!!last && last.passed && last.quiz_version === quiz.version)
  )
  const canClaim = allComplete && !cert && (!quiz || quiz.preview || passed)

  async function submitQuiz() {
    setBusy(true); setError(null)
    try {
      const res = await fetch(`/api/training/${slug}/quiz`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not grade the quiz.')
      setResult(data.result)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function claim() {
    setBusy(true); setError(null)
    try {
      const res = await fetch(`/api/training/${slug}/certificate`, { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not issue the certificate.')
      setCert(data.certificate)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!loaded) return null

  return (
    <div className="mt-4 space-y-4">
      {quiz && (
        <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-[#063456]">Course quiz</h2>
            <span className="text-xs text-gray-500">Pass mark {quiz.passMark}%</span>
          </div>
          {quiz.preview && (
            <p className="text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-3 py-2">
              Draft preview for admins. Learners don&apos;t see this quiz until it is marked live, and preview answers are not saved.
            </p>
          )}
          {last && !result && (
            <p className="text-sm text-gray-600">
              Last score: {last.score_percent}% {last.passed && last.quiz_version === quiz.version ? '(passed)' : '(not passed)'}
            </p>
          )}
          <ol className="space-y-4 list-decimal pl-5">
            {quiz.questions.map(q => {
              const graded = result?.results.find(r => r.id === q.id)
              return (
                <li key={q.id} className="space-y-2">
                  <p className="text-sm text-gray-900">{q.prompt}</p>
                  <div className="space-y-1">
                    {q.choices.map((c, i) => (
                      <label key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <input type="radio" name={q.id} checked={answers[q.id] === i} disabled={!!result}
                          onChange={() => setAnswers(a => ({ ...a, [q.id]: i }))} className="mt-1" />
                        <span>{c}</span>
                      </label>
                    ))}
                  </div>
                  {graded && (
                    <p className={`text-xs flex items-start gap-1 ${graded.correct ? 'text-emerald-700' : 'text-red-700'}`}>
                      {graded.correct ? <CheckCircle className="w-3.5 h-3.5 mt-0.5" /> : <XCircle className="w-3.5 h-3.5 mt-0.5" />}
                      <span>{graded.correct ? 'Correct.' : 'Not quite.'} {graded.explain}</span>
                    </p>
                  )}
                </li>
              )
            })}
          </ol>
          {result ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className={`text-sm font-semibold ${result.passed ? 'text-emerald-700' : 'text-red-700'}`}>
                {result.correct} of {result.total} correct ({result.scorePercent}%). {result.passed ? 'Passed.' : 'Not passed yet.'}
              </p>
              {!result.passed && (
                <button onClick={() => { setResult(null); setAnswers({}) }} className="text-sm text-amber-700 hover:underline">Try again</button>
              )}
            </div>
          ) : (
            <button onClick={submitQuiz} disabled={busy || Object.keys(answers).length < quiz.questions.length}
              className="px-4 py-2 rounded-lg bg-[#063456] text-white text-sm font-medium disabled:opacity-50">
              {busy ? 'Grading…' : 'Submit answers'}
            </button>
          )}
        </section>
      )}

      {cert ? (
        <section className="bg-white border border-emerald-200 rounded-xl p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-emerald-800 text-sm font-medium">
            <Award className="w-5 h-5" /> Certificate of completion issued
          </div>
          <Link href={`/certificates/${cert.certificate_number}`} className="text-sm text-amber-700 hover:underline">View and print</Link>
        </section>
      ) : canClaim ? (
        <section className="bg-white border border-gray-200 rounded-xl p-5 flex items-center justify-between gap-3">
          <p className="text-sm text-gray-700">You finished this course. You can get your certificate of completion now.</p>
          <button onClick={claim} disabled={busy} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium disabled:opacity-50">
            {busy ? 'Issuing…' : 'Get certificate'}
          </button>
        </section>
      ) : allComplete && quiz && !passed ? (
        <p className="text-sm text-gray-600">Pass the course quiz to get your certificate of completion.</p>
      ) : null}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
