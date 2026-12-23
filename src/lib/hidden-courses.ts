/**
 * Courses kept in the database but no longer shown on the site.
 *
 * The CMCA exam course is hidden because MCSA no longer offers a
 * certification or designation (Content Plan, Dec 2026). The rows stay in
 * the database until Andy decides whether to delete them.
 */
export const HIDDEN_COURSE_SLUGS: readonly string[] = ['mcsa-201-cmca-certification']

export function isHiddenCourse(slug: string | null | undefined): boolean {
  return !!slug && HIDDEN_COURSE_SLUGS.includes(slug)
}
