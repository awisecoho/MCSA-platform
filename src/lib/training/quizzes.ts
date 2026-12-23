/**
 * Course quizzes. Questions live in code so every change is reviewed in a
 * pull request. A quiz marked 'draft' is only shown to admins as a preview;
 * learners see it once its status is 'live'. Bump `version` whenever the
 * questions change, so old passes stay tied to the questions they answered.
 */

/** Score needed to pass any quiz, in percent. */
export const PASS_MARK_PERCENT = 80

export interface QuizQuestion {
  id: string
  prompt: string
  choices: string[]
  /** Index into choices of the correct answer. Never sent to the browser. */
  answer: number
  /** Shown after grading. Taken from the course text. */
  explain?: string
}

export interface CourseQuiz {
  courseSlug: string
  version: number
  status: 'draft' | 'live'
  questions: QuizQuestion[]
}

export const QUIZZES: CourseQuiz[] = [
  {
    // Drafted from the MCSA-101 Knowledge Check module. Needs Andy's review before going live.
    courseSlug: 'mcsa-101-introduction',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'You receive an assignment for a 2022 Chevrolet Tahoe PPV with a full emergency equipment package involved in a rear-end collision. What do you do first, before contacting anyone?',
        choices: ['Call the repair shop to book an inspection', 'Classify the vehicle', 'Ask the municipality which shop they use', 'Order the emergency equipment parts'],
        answer: 1,
        explain: 'Classify the vehicle first. The tier decides the documentation approach, the routing decision, and whether a specialist is needed.',
      },
      {
        id: 'q2',
        prompt: 'A municipality insists its usual body shop handles all its repairs. The vehicle is a Pierce pumper with rear compartment damage. What do you do?',
        choices: [
          'Send it to the municipality\'s shop, since it is their vehicle',
          'Refuse the municipality\'s shop without discussing it',
          'Ask whether the shop has Pierce-authorized technicians and the equipment for a full system inspection, and document your routing reasons',
          'Let the carrier choose the shop',
        ],
        answer: 2,
        explain: 'The routing decision is yours. Frame it as a capability question, not an override, and document your rationale in the file.',
      },
      {
        id: 'q3',
        prompt: 'A shop\'s estimate has one line: "Emergency equipment removal and reinstallation, 22 hours." What do you require instead?',
        choices: [
          'Nothing, if the total hours look reasonable',
          'A task-level breakdown with each piece of equipment and each operation (remove, reinstall, test) on its own line',
          'A second estimate from another shop',
          'A flat discount on the hours',
        ],
        answer: 1,
        explain: 'A lump-sum labor item is not acceptable. Require each task on its own line, then apply reasonableness ranges to each task.',
      },
      {
        id: 'q4',
        prompt: 'A carrier asks why cycle time on a municipal apparatus claim is longer than on a standard commercial truck. Which answer covers the reasons the course gives?',
        choices: [
          'Municipal paperwork only',
          'OEM inspection and authorization, longer parts lead times, and fewer qualified apparatus repair facilities',
          'Adjusters handle apparatus claims last',
          'Apparatus claims always go to litigation',
        ],
        answer: 1,
        explain: 'The course names three reasons: OEM involvement, parts lead time, and repair facility capacity.',
      },
    ],
  },
]

export function findQuiz(courseSlug: string): CourseQuiz | null {
  return QUIZZES.find(q => q.courseSlug === courseSlug) ?? null
}

/** The quiz learners must pass, or null when the course has no live quiz. */
export function liveQuiz(courseSlug: string): CourseQuiz | null {
  const q = findQuiz(courseSlug)
  return q && q.status === 'live' && q.questions.length > 0 ? q : null
}

/** Questions without their answers, safe to send to the browser. */
export function publicQuestions(quiz: CourseQuiz): { id: string; prompt: string; choices: string[] }[] {
  return quiz.questions.map(({ id, prompt, choices }) => ({ id, prompt, choices }))
}

export interface QuizResult {
  correct: number
  total: number
  scorePercent: number
  passed: boolean
  results: { id: string; correct: boolean; explain?: string }[]
}

export function gradeQuiz(quiz: CourseQuiz, answers: Record<string, number>, passMark = PASS_MARK_PERCENT): QuizResult {
  const results = quiz.questions.map(q => ({ id: q.id, correct: answers[q.id] === q.answer, explain: q.explain }))
  const correct = results.filter(r => r.correct).length
  const total = quiz.questions.length
  const scorePercent = total === 0 ? 0 : Math.round((correct / total) * 100)
  return { correct, total, scorePercent, passed: total > 0 && scorePercent >= passMark, results }
}
