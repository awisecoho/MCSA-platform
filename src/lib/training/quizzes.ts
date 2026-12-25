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
  {
    // Drafted from MCSA-102 module text. Needs Andy's review before going live.
    courseSlug: 'mcsa-102-vehicle-classification',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'A code enforcement pickup has a light bar and a radio but is otherwise a standard truck. How do you classify it?',
        choices: ['Tier 1, because the base truck is standard', 'Tier 3, because it has lights', 'Tier 2, because classification follows the highest complexity present', 'It does not need a classification'],
        answer: 2,
        explain: 'The course calls this a common misclassification. The equipment package pushes it to Tier 2, because classification follows the highest complexity present.',
      },
      {
        id: 'q2',
        prompt: 'You are unsure whether a unit is Tier 2 or Tier 3. What does the course tell you to do?',
        choices: ['Classify Tier 3', 'Classify Tier 2 and upgrade later if needed', 'Ask the shop to decide', 'Leave the tier blank until the estimate comes in'],
        answer: 0,
        explain: 'The hard rule: when uncertain between Tier 2 and Tier 3, classify Tier 3. Under-classifying risks missed damage and supplements; over-classifying costs a few extra documentation steps.',
      },
      {
        id: 'q3',
        prompt: 'How should a police vehicle with a full emergency equipment package be treated for documentation, routing and scope?',
        choices: ['As Tier 1, like the retail model', 'As Tier 2, like a plow truck', 'It depends only on the mileage', 'As Tier 3'],
        answer: 3,
        explain: 'The course places police vehicles at Tier 2.5 and says any police vehicle with a full emergency equipment package should be treated as Tier 3 for documentation, routing and scope.',
      },
      {
        id: 'q4',
        prompt: 'A pumper is hit in the rear compartment. Under the system trigger concept, what else must be inspected?',
        choices: ['Nothing beyond the damaged doors', 'The pump panel and the electrical system', 'Only the tires', 'Only the cab interior'],
        answer: 1,
        explain: 'The system trigger table lists pump panel and electrical system checks for rear compartment damage. Never evaluate a single system in isolation on a Tier 3 apparatus.',
      },
      {
        id: 'q5',
        prompt: 'A Type III ambulance has a front collision, and the module looks undamaged. What is the critical inspection area?',
        choices: ['The cab-module junction', 'The rear doors', 'The roof lights only', 'The tires and wheels'],
        answer: 0,
        explain: 'On a Type III ambulance the cab-module junction is the critical inspection area. Any front collision must include a junction inspection.',
      },
    ],
  },
  {
    // Drafted from MCSA-103 module text. Needs Andy's review before going live.
    courseSlug: 'mcsa-103-documentation-standards',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'What is the most important documentation rule in this course?',
        choices: ['Photograph only the damage', 'Let the shop take the photos', 'Document what exists, not just what is broken', 'Photograph the damage first, then decide what else matters'],
        answer: 2,
        explain: 'Photos of undamaged systems document what existed before the loss. Both damage photos and photos of what exists are required.',
      },
      {
        id: 'q2',
        prompt: 'At a new inspection, what does the course say to do before you photograph any damage?',
        choices: ['Write the estimate', 'Call the carrier', 'Remove damaged parts to see behind them', 'Do a full walk-around and photograph every system, piece of equipment and compartment'],
        answer: 3,
        explain: 'The field application: do a full walk-around first and photograph every system, every piece of equipment and every compartment, then photograph the damage.',
      },
      {
        id: 'q3',
        prompt: 'For a Tier 3 apparatus, which readings does the cab photo series need?',
        choices: ['Odometer only', 'Both odometer and engine hours', 'Engine hours only', 'Neither, if the VIN is legible'],
        answer: 1,
        explain: 'The Tier 3 cab series calls for odometer AND engine hours, and says both are required.',
      },
      {
        id: 'q4',
        prompt: 'What must every photo of a piece of equipment communicate?',
        choices: ['Only the date', 'Component name, condition and location on the vehicle', 'The repair cost', 'The adjuster\'s name'],
        answer: 1,
        explain: 'The labeling requirement: component name, condition (damaged, undamaged or unknown pending inspection) and location on the vehicle.',
      },
      {
        id: 'q5',
        prompt: 'A shop says the push bumper lights were damaged before the loss. Your file shows them photographed as undamaged at your inspection. What does that record do?',
        choices: ['Nothing, the shop\'s word decides', 'It means you must pay for the lights', 'It requires a second inspection', 'It closes the dispute'],
        answer: 3,
        explain: 'The timestamped photo documents the lights as undamaged after the collision, which closes the dispute.',
      },
    ],
  },
  {
    // Drafted from MCSA-104 module text. Needs Andy's review before going live.
    // Questions test the method only, not the hour ranges, which the course review still has to source.
    courseSlug: 'mcsa-104-labor-control',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'A shop estimate reads "Emergency equipment R&I, 18 hours" with no breakdown. Under Fleet Resource Center standards, what is this?',
        choices: ['A non-compliant file until the labor is broken into tasks', 'Acceptable if the total looks reasonable', 'Acceptable if the shop is experienced', 'Acceptable for police vehicles only'],
        answer: 0,
        explain: 'The hard rule: no lump-sum labor is accepted on any Fleet Resource Center-standard file. A file submitted with lump-sum labor is non-compliant.',
      },
      {
        id: 'q2',
        prompt: 'What does the course say to ask the shop for before you discuss any dollar amounts?',
        choices: ['Its hourly rate', 'A discount', 'An itemized, task-level labor breakdown', 'Its parts supplier'],
        answer: 2,
        explain: 'The field application: ask for an itemized breakdown first. If the shop cannot provide task-level labor, document that you require it.',
      },
      {
        id: 'q3',
        prompt: 'How should wiring work be handled on an estimate?',
        choices: ['Included inside the installation labor', 'Left out, since it is part of the vehicle', 'As its own separate line item', 'Billed only if the shop asks'],
        answer: 2,
        explain: 'Wiring is always a separate line item. Its complexity varies widely, hidden damage lives there, and it is where the most inflation occurs.',
      },
      {
        id: 'q4',
        prompt: 'A shop bills the same time per unit for unit 1 and unit 8 of identical marker lights. What principle applies?',
        choices: ['Quantity scaling, since repeated identical tasks take less time per unit', 'Each unit is always billed at full rate', 'Only the first unit is billed', 'Marker lights are never billed'],
        answer: 0,
        explain: 'The course says repetitive identical tasks are not billed at the same per-unit rate for unit 1 and unit 8, and applies quantity scaling.',
      },
      {
        id: 'q5',
        prompt: 'The shop says a job is complex but has no photos or OEM documents to show it. How do you treat the labor?',
        choices: ['At the high end of the range', 'At double the range', 'Reject the whole estimate', 'At mid-range'],
        answer: 3,
        explain: 'High-end labor needs a documented access obstruction, complexity or damage extension. "Shop says it is complex" without one of those is mid-range labor.',
      },
    ],
  },
  {
    // Drafted from MCSA-105 module text. Needs Andy's review before going live.
    // Questions test the method only, not the dollar bands, which the course review still has to source.
    courseSlug: 'mcsa-105-valuation',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'For fire apparatus components and systems, what is the primary valuation authority?',
        choices: ['The shop invoice', 'An OEM or manufacturer quote', 'What the department paid years ago', 'A general parts website'],
        answer: 1,
        explain: 'The source hierarchy puts the OEM or manufacturer quote first for apparatus components and systems.',
      },
      {
        id: 'q2',
        prompt: 'A shop submits its purchase invoice for a replacement part. How does the course treat it?',
        choices: ['As one data point that needs corroboration, not as market value', 'As market value', 'As the final word if it is recent', 'As irrelevant'],
        answer: 0,
        explain: 'The invoice rule: an invoice is one purchase from one source at one time. It is a reference point, not an authority.',
      },
      {
        id: 'q3',
        prompt: 'A shop quotes a fire pump component "from memory" with no paperwork. What do you require?',
        choices: ['Nothing, the shop knows its trade', 'A second shop\'s memory', 'A written quote from an authorized OEM dealer with part number, price and lead time', 'A discount off the quoted figure'],
        answer: 2,
        explain: 'Pump components are Quote Required. The shop\'s memory is not a valuation source, so require a written OEM dealer quote attached to the file.',
      },
      {
        id: 'q4',
        prompt: 'A replacement part would be an upgrade over the damaged one. Who decides whether betterment applies?',
        choices: ['The adjuster alone', 'The shop', 'Fleet Resource Center sets the betterment rule', 'The carrier, as a policy decision, with the adjuster flagging and documenting it'],
        answer: 3,
        explain: 'Betterment is a carrier policy decision. Fleet Resource Center does not set betterment rules. Flag a meaningful upgrade and document it for the carrier.',
      },
      {
        id: 'q5',
        prompt: 'When is it right to apply a pre-loss condition factor?',
        choices: ['Always, on every component', 'When photos document pre-loss condition, age is known, and condition was less than new', 'Never, parts are always valued as new', 'Only when the shop agrees'],
        answer: 1,
        explain: 'Apply the factor when photos document pre-loss condition, age is known and condition was less than new, and record the factor and rationale in the file.',
      },
    ],
  },
  {
    // Drafted from MCSA-106 module text. Needs Andy's review before going live.
    courseSlug: 'mcsa-106-repair-facility',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'Who makes the repair routing decision?',
        choices: ['The municipality', 'The adjuster', 'The shop', 'Whoever has the vehicle'],
        answer: 1,
        explain: 'The routing decision belongs to the adjuster, not the municipality and not the shop.',
      },
      {
        id: 'q2',
        prompt: 'A fully equipped police vehicle needs front-end repair. What is the minimum facility type?',
        choices: ['A standard body shop', 'Any shop the municipality likes', 'The dealership\'s service lane', 'A specialty upfitter shop'],
        answer: 3,
        explain: 'The routing matrix calls for a specialty upfitter shop at minimum for police vehicles. A body shop cannot properly reinstall and test the integrated lighting and siren system.',
      },
      {
        id: 'q3',
        prompt: 'A Tier 2 plow truck has front bumper damage and hydraulic system damage. How should it be routed?',
        choices: ['Split: body shop for the vehicle, hydraulic specialist for the plow system', 'All to a body shop', 'All to the OEM', 'Leave the hydraulics for the municipality to fix'],
        answer: 0,
        explain: 'Split routing. Document who removes the plow, who reinstalls it and who does the final hydraulic function test.',
      },
      {
        id: 'q4',
        prompt: 'OEM involvement on a Tier 3 repair can take which forms?',
        choices: ['Only an OEM facility doing the full repair', 'A phone call with no record', 'An OEM inspection report, an OEM repair authorization, or an OEM completion certification', 'The shop\'s statement that it follows OEM methods'],
        answer: 2,
        explain: 'The course names three forms: an inspection report, a repair authorization and a completion certification. Document which one occurred.',
      },
      {
        id: 'q5',
        prompt: 'A municipality insists its usual shop repair a vehicle that needs specialty work. How does the course suggest you handle it?',
        choices: ['Give in to keep the relationship', 'Refuse without discussion', 'Frame it as a capability question and document the routing rationale', 'Let the carrier argue with them'],
        answer: 2,
        explain: 'Frame the conversation as a capability question. That respects the relationship while protecting the routing decision, and the rationale goes in the file.',
      },
    ],
  },
  {
    // Drafted from MCSA-107 module text. Needs Andy's review before going live.
    courseSlug: 'mcsa-107-police-vehicles',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'Can you use retail Ford Explorer data to estimate a Ford Police Interceptor Utility?',
        choices: ['No, the PIU is a separate vehicle program with factory differences', 'Yes, it is the same vehicle', 'Yes, for body panels only', 'Only if the PIU is a hybrid'],
        answer: 0,
        explain: 'The PIU is a separate vehicle program from the retail Explorer, and the course says never to use retail Explorer data for it.',
      },
      {
        id: 'q2',
        prompt: 'At a police vehicle loss, what do you document first?',
        choices: ['The upfit equipment', 'The shop estimate', 'The officer\'s statement', 'The factory platform'],
        answer: 3,
        explain: 'Identify and document the factory platform before evaluating the upfit layer. The platform sets the baseline; the upfit sets the equipment scope.',
      },
      {
        id: 'q3',
        prompt: 'A shop scopes "light bar R&I" and "siren R&I" separately on a vehicle where one controller runs both. What is the problem?',
        choices: ['There is none', 'It double-bills the shared connections', 'The siren should not be scoped at all', 'The light bar should be replaced, not removed'],
        answer: 1,
        explain: 'Lighting and siren share one controller as an integrated system. Scoping them separately double-bills the shared connections.',
      },
      {
        id: 'q4',
        prompt: 'A hybrid PIU is in a collision. What extra documentation does the course call for?',
        choices: ['Document the 12V and high-voltage systems separately', 'None', 'Only the fuel level', 'Only the tire pressures'],
        answer: 0,
        explain: 'The hybrid PIU adds electrical complexity, and its 12V and high-voltage systems must be documented separately.',
      },
      {
        id: 'q5',
        prompt: 'Why can a B-pillar repair on a police vehicle add interior work to the scope?',
        choices: ['It never does', 'The radio is always in the B-pillar', 'The prisoner partition may be mounted there and must be removed', 'The light bar wiring runs only through the B-pillar'],
        answer: 2,
        explain: 'Partitions are bolted through the floor and ceiling or through the B-pillar, so any B-pillar repair requires partition removal.',
      },
    ],
  },
  {
    // Drafted from MCSA-108 module text. Needs Andy's review before going live.
    courseSlug: 'mcsa-108-ambulance',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'For OEM guidance on an ambulance module, who do you contact?',
        choices: ['The chassis manufacturer', 'The tire dealer', 'The dispatch center', 'The module manufacturer'],
        answer: 3,
        explain: 'The module manufacturer is who you contact for OEM guidance, not the chassis manufacturer.',
      },
      {
        id: 'q2',
        prompt: 'Besides mileage, what reading should you document on an ambulance, and why?',
        choices: ['Fuel level, for the claim total', 'Engine hours, because ambulances build hours on extended idle', 'Tire tread only', 'Radio frequency'],
        answer: 1,
        explain: 'Document engine hours, not just mileage, because ambulances accumulate hours on extended idle.',
      },
      {
        id: 'q3',
        prompt: 'The oxygen system is outside the direct damage zone. Can you assume it is undamaged?',
        choices: ['Yes', 'No, collision shock loads can affect valve seals and plumbing throughout the vehicle', 'Only if it is a Type II', 'Only if the cot is undamaged'],
        answer: 1,
        explain: 'Do not assume the oxygen system is undamaged because it is outside the damage zone. Shock loads can affect valve seals and plumbing connections.',
      },
      {
        id: 'q4',
        prompt: 'Why must the cot fastener system be tested after a collision?',
        choices: ['For appearance', 'Only to value it for salvage', 'It does not need testing', 'It is a patient safety item'],
        answer: 3,
        explain: 'The cot fastener system must be tested for retention function after a collision because it is a patient safety item.',
      },
      {
        id: 'q5',
        prompt: 'When does the remount conversation come up?',
        choices: ['When the chassis is beyond economical repair or at end of life and the module is in good condition with service life left', 'On every ambulance claim', 'Only when the module is badly damaged', 'Only when the department asks for a new unit'],
        answer: 0,
        explain: 'A remount fits when the chassis is damaged beyond economical repair or worn out and the module still has significant service life. Document the analysis either way.',
      },
    ],
  },
  {
    // Drafted from MCSA-109 module text. Needs Andy's review before going live.
    courseSlug: 'mcsa-109-fire-apparatus',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'What document does the course call the most important one to request at first contact with the fleet manager?',
        choices: ['The fuel log', 'The driver\'s license', 'The build sheet', 'The department budget'],
        answer: 2,
        explain: 'Every custom apparatus is built to a unique specification. Request the build sheet at first contact, or you are estimating a custom system blind.',
      },
      {
        id: 'q2',
        prompt: 'An aerial unit was hit near the turntable, and its structural integrity is not yet confirmed. What do you do with the aerial device?',
        choices: ['Operate it to test it', 'Let the shop decide', 'Do not operate it until an OEM structural inspection', 'Operate it at half extension'],
        answer: 2,
        explain: 'An aerial device with unconfirmed structural integrity after a collision must not be operated. It needs an OEM structural inspection first.',
      },
      {
        id: 'q3',
        prompt: 'Is it your job to decide whether the pump still works?',
        choices: ['No, but you must identify that a certified pump test is required and document it', 'Yes, by running it yourself', 'No, and you do not need to mention it', 'Yes, by asking the driver'],
        answer: 0,
        explain: 'Pump function needs a certified pump test. Your responsibility is to identify that the test is required and document that requirement.',
      },
      {
        id: 'q4',
        prompt: 'Who performs NFPA 1911 service testing after a repair?',
        choices: ['The repair shop', 'The adjuster', 'The municipality\'s mechanic, always', 'A certified testing agency'],
        answer: 3,
        explain: 'The course says testing must be by a certified testing agency, not the repair shop, and the testing cost belongs in the scope.',
      },
      {
        id: 'q5',
        prompt: 'When you are not sure whether a system needs OEM involvement, what should the file say?',
        choices: ['Nothing until you are sure', '"Requires OEM assessment," with the reason documented', '"No OEM needed"', 'Whatever the shop recommends'],
        answer: 1,
        explain: 'If you are uncertain, note it as "requires OEM assessment" and document why.',
      },
    ],
  },
  {
    // Drafted from MCSA-110 module text. Needs Andy's review before going live.
    courseSlug: 'mcsa-110-municipal-fleet',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'A plow\'s cutting edge was heavily worn at the time of the collision. How do you treat it?',
        choices: ['Document the remaining thickness; only collision damage belongs in the scope', 'Replace it as collision damage', 'Ignore it', 'Charge the municipality for it'],
        answer: 0,
        explain: 'The cutting edge is a wear component. Document its remaining thickness, and include only damage attributable to the collision.',
      },
      {
        id: 'q2',
        prompt: 'Why does the course have you cycle a plow through its full range of motion, if safe?',
        choices: ['To test the driver', 'To clean the blade', 'Hydraulic damage may not be visible until the plow is cycled', 'It is not needed'],
        answer: 2,
        explain: 'A hydraulic leak from collision impact may not show until the plow is cycled. Document any hesitation, uneven movement or leaks.',
      },
      {
        id: 'q3',
        prompt: 'Is a dump truck scope complete without a body-up inspection?',
        choices: ['Yes, if the body looks straight', 'Yes, for rear-end collisions', 'Only for 10-yard bodies', 'No, significant structural damage is only visible with the body raised'],
        answer: 3,
        explain: 'Body-up inspection cannot be skipped. Any scope that does not include it is incomplete.',
      },
      {
        id: 'q4',
        prompt: 'A bucket truck took a side hit while the bucket was raised. Before any aerial repair or operation, what is required?',
        choices: ['Nothing', 'An inspection by the aerial OEM, such as Altec', 'A body shop estimate only', 'A test lift by the crew'],
        answer: 1,
        explain: 'Do not operate the boom until the OEM inspection is done. OEM involvement is mandatory for the aerial system.',
      },
      {
        id: 'q5',
        prompt: 'How is public works equipment usually routed for repair?',
        choices: ['All to one body shop', 'Split: base chassis to a commercial body shop, attachment or system to a specialty shop', 'All to the municipality\'s garage', 'All to the chassis dealer'],
        answer: 1,
        explain: 'Public works equipment almost always needs split routing. Document who does what, in what order, and who does the final function test.',
      },
    ],
  },
  {
    // Drafted from MCSA-301 module text. Needs Andy's review before going live.
    courseSlug: 'mcsa-301-file-compliance',
    version: 1,
    status: 'draft',
    questions: [
      {
        id: 'q1',
        prompt: 'A file scores 22 of 25 but has lump-sum labor. What is the result?',
        choices: ['Pass, the score is above 20', 'Pass with a note', 'It depends on the vehicle tier', 'Automatic failure'],
        answer: 3,
        explain: 'Lump-sum labor is an automatic failure trigger, regardless of overall score.',
      },
      {
        id: 'q2',
        prompt: 'What is the minimum passing compliance score?',
        choices: ['20 of 25', '15 of 25', '18 of 25', '25 of 25'],
        answer: 0,
        explain: 'Files are scored on 25 checkpoints. The minimum passing score is 20 of 25 (80%).',
      },
      {
        id: 'q3',
        prompt: 'When checking photos in a file review, do you give partial credit?',
        choices: ['Yes, for most photos present', 'Yes, for Tier 1 files', 'No, a photo requirement is either met or it is not', 'Only for new adjusters'],
        answer: 2,
        explain: 'Do not give partial credit. A photo requirement is either met or it is not.',
      },
      {
        id: 'q4',
        prompt: 'How does the course frame file review feedback?',
        choices: ['As discipline', 'As optional', 'As a quality improvement tool', 'As a matter for the carrier only'],
        answer: 2,
        explain: 'File reviews are a quality improvement tool, not a disciplinary action. Point to the failed category and show how to fix it.',
      },
      {
        id: 'q5',
        prompt: 'The same adjuster\'s files keep failing the documentation category. What does that call for?',
        choices: ['Documentation training', 'More feedback on each file', 'Removing the category', 'Nothing'],
        answer: 0,
        explain: 'Pattern recognition: consistent failure in one category means the adjuster needs training, not just feedback on individual files.',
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
