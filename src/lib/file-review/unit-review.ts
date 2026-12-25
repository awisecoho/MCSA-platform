/**
 * Unit-type checks for Andy's file review, built only from published facts
 * and component rows. Each check is a question about the file; the fact or
 * maker document it rests on is shown under it with its source, so a
 * trainee can see why the check is there. Checks with no source are steps
 * ("Run the VIN through the recall lookup"), not claims about the unit.
 * Nothing ticked is saved: the site stores no claim data.
 */
import { buildChecklist, type ChecklistItem as SourceItem, type ChecklistSource } from '@/lib/reference/unit-checklist'
import type { UnitFact } from '@/lib/reference/unit-facts'
import type { UnitComponent } from '@/lib/reference/unit-components'

export interface UnitReviewItem {
  id: string
  /** The question to answer about the file. */
  label: string
  /** The published fact or maker list behind the check, if any. */
  reference: string | null
  /** The builder or model a fact is limited to, if any. */
  appliesTo: string | null
  sources: ChecklistSource[]
}

export interface UnitReviewGroup {
  key: 'plates' | 'parts' | 'checks' | 'recalls'
  heading: string
  items: UnitReviewItem[]
}

export interface UnitReview {
  unitType: string
  groups: UnitReviewGroup[]
  /** Handling and safety facts to go over with a trainee. No checkbox. */
  teachingNotes: SourceItem[]
  factCount: number
  componentCount: number
}

function slugPart(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function fromFact(prefix: string, label: string, item: SourceItem): UnitReviewItem {
  return {
    id: `${prefix}-${item.key}`,
    label,
    reference: item.text,
    appliesTo: item.appliesTo,
    sources: item.source ? [item.source] : [],
  }
}

/** The unit-type checks for one unit type. Rows for other unit types are ignored. */
export function unitReviewFor(unitType: string, facts: UnitFact[], components: UnitComponent[]): UnitReview {
  const list = buildChecklist(unitType, facts, components)
  const section = (key: string) => list.sections.find(s => s.key === key)

  const plates: UnitReviewGroup = {
    key: 'plates',
    heading: 'Plates and labels',
    items: (section('identify')?.items ?? []).map(i =>
      fromFact('plate', 'The file has a photo of this plate or label, where it applies to this unit', i)),
  }

  const componentSection = section('components')
  const parts: UnitReviewGroup = {
    key: 'parts',
    heading: 'Parts',
    items: [
      ...(componentSection?.components ?? []).map(c => ({
        id: `part-${slugPart(c.component)}`,
        label: `${c.component}: maker, model and serial recorded, with a photo of its plate where it has one`,
        reference: c.makers.length > 0 ? `Makers with documents in the library: ${c.makers.join(', ')}` : null,
        appliesTo: null,
        sources: c.documents.map(d => d.source).filter((s): s is ChecklistSource => s !== null),
      })),
      ...(componentSection?.items ?? []).map(i =>
        fromFact('build', 'The unit description in the file agrees with this, where it applies', i)),
    ],
  }

  const checks: UnitReviewGroup = {
    key: 'checks',
    heading: 'Checks and tests',
    items: (section('checks')?.items ?? []).map(i =>
      fromFact('check', 'The file notes the latest record of this check, or says none was found', i)),
  }

  const recalls: UnitReviewGroup = {
    key: 'recalls',
    heading: 'Recalls',
    items: [
      { id: 'recall-lookup', label: 'VIN run through the public recall lookup, with the result noted in the file', reference: null, appliesTo: null, sources: [] },
      ...(section('recalls')?.items ?? []).map(i =>
        fromFact('recall', 'The file says whether this recall applies to the unit', i)),
    ],
  }

  return {
    unitType,
    groups: [plates, parts, checks, recalls].filter(g => g.items.length > 0),
    teachingNotes: section('handling')?.items ?? [],
    factCount: list.factCount,
    componentCount: list.componentCount,
  }
}
