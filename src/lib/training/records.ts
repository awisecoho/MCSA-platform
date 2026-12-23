/**
 * Database access for quiz attempts and certificates of completion.
 * The tables come from migrations/0003_training_records.sql.
 */
import { pool } from '@/lib/db'
import { newCertificateNumber } from './certificates'

export interface QuizAttempt {
  id: string; clerk_id: string; course_slug: string; quiz_version: number
  score_percent: number; passed: boolean; created_at: string
}

export interface CompletionCertificate {
  id: string; certificate_number: string; clerk_id: string; course_slug: string
  course_title: string; recipient_name: string; issued_at: string; revoked_at: string | null
}

export async function recordAttempt(a: Omit<QuizAttempt, 'id' | 'created_at'>): Promise<QuizAttempt> {
  const { rows } = await pool.query<QuizAttempt>(
    `INSERT INTO mcsa_quiz_attempts (clerk_id, course_slug, quiz_version, score_percent, passed)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [a.clerk_id, a.course_slug, a.quiz_version, a.score_percent, a.passed],
  )
  return rows[0]
}

export async function latestAttempt(clerkId: string, courseSlug: string): Promise<QuizAttempt | null> {
  const { rows } = await pool.query<QuizAttempt>(
    `SELECT * FROM mcsa_quiz_attempts WHERE clerk_id = $1 AND course_slug = $2 ORDER BY created_at DESC LIMIT 1`,
    [clerkId, courseSlug],
  )
  return rows[0] ?? null
}

export async function hasPassed(clerkId: string, courseSlug: string, version: number): Promise<boolean> {
  const { rows } = await pool.query(
    `SELECT 1 FROM mcsa_quiz_attempts WHERE clerk_id = $1 AND course_slug = $2 AND quiz_version = $3 AND passed LIMIT 1`,
    [clerkId, courseSlug, version],
  )
  return rows.length > 0
}

/** Course title and whether the learner has finished every module. */
export async function courseCompletion(clerkId: string, courseSlug: string): Promise<{ title: string; complete: boolean } | null> {
  const { rows } = await pool.query<{ title: string; completed_at: string | null; progress_percent: number | null }>(
    `SELECT c.title, e.completed_at, e.progress_percent
       FROM mcsa_courses c
       LEFT JOIN mcsa_enrollments e ON e.course_id = c.id AND e.clerk_id = $1
      WHERE c.slug = $2 AND c.is_published = true
      ORDER BY e.created_at ASC NULLS LAST LIMIT 1`,
    [clerkId, courseSlug],
  )
  const r = rows[0]
  if (!r) return null
  return { title: r.title, complete: r.completed_at !== null || (r.progress_percent ?? 0) >= 100 }
}

export async function findCertificate(clerkId: string, courseSlug: string): Promise<CompletionCertificate | null> {
  const { rows } = await pool.query<CompletionCertificate>(
    `SELECT * FROM mcsa_completion_certificates WHERE clerk_id = $1 AND course_slug = $2`, [clerkId, courseSlug],
  )
  return rows[0] ?? null
}

/** Issues a certificate, or returns the one already issued for this course. */
export async function issueCertificate(clerkId: string, courseSlug: string, courseTitle: string, name: string): Promise<CompletionCertificate> {
  for (let tries = 0; tries < 3; tries++) {
    const { rows } = await pool.query<CompletionCertificate>(
      `INSERT INTO mcsa_completion_certificates (certificate_number, clerk_id, course_slug, course_title, recipient_name)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (clerk_id, course_slug) DO NOTHING RETURNING *`,
      [newCertificateNumber(), clerkId, courseSlug, courseTitle, name],
    ).catch(err => {
      // A clash on the random number: try again with a new one.
      if ((err as { code?: string }).code === '23505') return { rows: [] as CompletionCertificate[] }
      throw err
    })
    if (rows[0]) return rows[0]
    const existing = await findCertificate(clerkId, courseSlug)
    if (existing) return existing
  }
  throw new Error('Could not issue a certificate number')
}

export async function certificatesFor(clerkId: string): Promise<CompletionCertificate[]> {
  const { rows } = await pool.query<CompletionCertificate>(
    `SELECT * FROM mcsa_completion_certificates WHERE clerk_id = $1 AND revoked_at IS NULL ORDER BY issued_at DESC`, [clerkId],
  )
  return rows
}

export async function certificateByNumber(number: string): Promise<CompletionCertificate | null> {
  const { rows } = await pool.query<CompletionCertificate>(
    `SELECT * FROM mcsa_completion_certificates WHERE certificate_number = $1`, [number],
  )
  return rows[0] ?? null
}
