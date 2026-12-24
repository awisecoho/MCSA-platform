import { describe, it, expect } from 'vitest'
import { gradeQuiz, publicQuestions, liveQuiz, QUIZZES, PASS_MARK_PERCENT, type CourseQuiz } from '../quizzes'

const quiz: CourseQuiz = {
  courseSlug: 'test', version: 1, status: 'live',
  questions: [
    { id: 'a', prompt: 'A?', choices: ['x', 'y'], answer: 0 },
    { id: 'b', prompt: 'B?', choices: ['x', 'y'], answer: 1 },
    { id: 'c', prompt: 'C?', choices: ['x', 'y'], answer: 1 },
    { id: 'd', prompt: 'D?', choices: ['x', 'y'], answer: 0 },
    { id: 'e', prompt: 'E?', choices: ['x', 'y'], answer: 0 },
  ],
}

describe('quizzes', () => {
  it('grades and applies the pass mark', () => {
    const all = gradeQuiz(quiz, { a: 0, b: 1, c: 1, d: 0, e: 0 })
    expect(all).toMatchObject({ correct: 5, total: 5, scorePercent: 100, passed: true })
    const four = gradeQuiz(quiz, { a: 0, b: 1, c: 1, d: 0, e: 1 })
    expect(four.scorePercent).toBe(80)
    expect(four.passed).toBe(80 >= PASS_MARK_PERCENT)
    expect(gradeQuiz(quiz, { a: 0 }).passed).toBe(false)
  })

  it('never sends answers to the browser', () => {
    for (const q of publicQuestions(quiz)) expect(q).not.toHaveProperty('answer')
  })

  it('does not treat draft quizzes as live', () => {
    for (const q of QUIZZES) if (q.status === 'draft') expect(liveQuiz(q.courseSlug)).toBeNull()
  })

  it('has one quiz per course', () => {
    const slugs = QUIZZES.map(q => q.courseSlug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('has well-formed questions', () => {
    for (const q of QUIZZES) {
      const ids = new Set<string>()
      for (const item of q.questions) {
        expect(item.answer).toBeGreaterThanOrEqual(0)
        expect(item.answer).toBeLessThan(item.choices.length)
        expect(ids.has(item.id)).toBe(false)
        ids.add(item.id)
      }
    }
  })
})
