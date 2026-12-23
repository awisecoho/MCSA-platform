export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { liveQuiz } from '@/lib/training/quizzes'
import { courseCompletion, findCertificate, hasPassed, issueCertificate } from '@/lib/training/records'
import { certificateBlocker, isMissingTable, recipientName, NOT_SET_UP_MESSAGE } from '@/lib/training/certificates'

// GET: the learner's certificate for this course, if any.
export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ certificate: null })
  try {
    return NextResponse.json({ certificate: await findCertificate(userId, params.slug) })
  } catch (err) {
    if (isMissingTable(err)) return NextResponse.json({ certificate: null, notSetUp: true })
    throw err
  }
}

// POST: issue the certificate of completion once the course (and its live quiz) is done.
export async function POST(_req: Request, { params }: { params: { slug: string } }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
  try {
    const existing = await findCertificate(userId, params.slug)
    if (existing) return NextResponse.json({ certificate: existing })

    const course = await courseCompletion(userId, params.slug)
    if (!course) return NextResponse.json({ error: 'Course not found.' }, { status: 404 })
    const quiz = liveQuiz(params.slug)
    const blocker = certificateBlocker({
      modulesComplete: course.complete,
      quizRequired: quiz !== null,
      quizPassed: quiz ? await hasPassed(userId, params.slug, quiz.version) : false,
    })
    if (blocker) return NextResponse.json({ error: blocker }, { status: 409 })

    const user = await currentUser()
    const name = recipientName(user?.firstName, user?.lastName)
    if (!name) return NextResponse.json({ error: 'Add your name to your account first.' }, { status: 409 })
    const certificate = await issueCertificate(userId, params.slug, course.title, name)
    return NextResponse.json({ certificate }, { status: 201 })
  } catch (err) {
    if (isMissingTable(err)) return NextResponse.json({ error: NOT_SET_UP_MESSAGE }, { status: 503 })
    throw err
  }
}
