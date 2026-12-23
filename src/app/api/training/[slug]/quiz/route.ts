export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getUserAccess } from '@/lib/auth'
import { findQuiz, gradeQuiz, publicQuestions, PASS_MARK_PERCENT } from '@/lib/training/quizzes'
import { recordAttempt, latestAttempt } from '@/lib/training/records'
import { isMissingTable, NOT_SET_UP_MESSAGE } from '@/lib/training/certificates'

/** A live quiz for any signed-in learner; a draft quiz only for admins, as a preview. */
async function quizFor(slug: string) {
  const access = await getUserAccess()
  if (!access.userId) return { error: NextResponse.json({ error: 'Sign in to take the quiz.' }, { status: 401 }) }
  const quiz = findQuiz(slug)
  const preview = quiz?.status === 'draft' && access.role === 'admin'
  if (!quiz || quiz.questions.length === 0 || (quiz.status !== 'live' && !preview)) return { quiz: null, userId: access.userId, preview: false }
  return { quiz, userId: access.userId, preview }
}

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const r = await quizFor(params.slug)
  if ('error' in r) return r.error
  if (!r.quiz) return NextResponse.json({ quiz: null })
  let last = null
  if (!r.preview) {
    try { last = await latestAttempt(r.userId, params.slug) } catch (err) { if (!isMissingTable(err)) throw err }
  }
  return NextResponse.json({
    quiz: { version: r.quiz.version, passMark: PASS_MARK_PERCENT, preview: r.preview, questions: publicQuestions(r.quiz) },
    lastAttempt: last,
  })
}

const answersSchema = z.object({ answers: z.record(z.string(), z.number().int().min(0).max(20)) })

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const r = await quizFor(params.slug)
  if ('error' in r) return r.error
  if (!r.quiz) return NextResponse.json({ error: 'This course has no quiz.' }, { status: 404 })
  const parsed = answersSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Answers are missing or invalid.' }, { status: 400 })

  const result = gradeQuiz(r.quiz, parsed.data.answers)
  if (r.preview) return NextResponse.json({ result, recorded: false, preview: true })
  try {
    await recordAttempt({
      clerk_id: r.userId, course_slug: params.slug, quiz_version: r.quiz.version,
      score_percent: result.scorePercent, passed: result.passed,
    })
  } catch (err) {
    if (isMissingTable(err)) return NextResponse.json({ error: NOT_SET_UP_MESSAGE }, { status: 503 })
    throw err
  }
  return NextResponse.json({ result, recorded: true })
}
