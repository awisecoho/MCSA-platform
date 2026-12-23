export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { isHiddenCourse } from '@/lib/hidden-courses'

export async function GET(
  req: Request,
  { params }: { params: { slug: string } }
) {
  if (isHiddenCourse(params.slug)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  try {
    const courses = await sql`
      SELECT * FROM mcsa_courses
      WHERE slug = ${params.slug} AND is_published = true
      LIMIT 1
    `
    if (!courses.length) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const modules = await sql`
      SELECT id, course_id, title, content, duration_minutes, order_index, is_preview
      FROM mcsa_modules
      WHERE course_id = ${courses[0].id}
      ORDER BY order_index
    `
    return NextResponse.json({ course: courses[0], modules })
  } catch (err) {
    return NextResponse.json({ error: 'Database error' }, { status: 500 })
  }
}
