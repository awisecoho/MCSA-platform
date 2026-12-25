/**
 * The on-site checklist for one unit type, built only from published facts
 * and component rows. Every line that states something about the unit
 * comes from a fact or a maker document and carries its source. The only
 * lines with no source are the steps themselves ("Record the maker, model
 * and serial"), which say what to write down, not what is true.
 * Nothing ticked on the checklist is saved: the site stores no claim data.
 */
import { COMPONENTS_BY_UNIT_TYPE, groupComponents, type UnitComponent } from './unit-components'
import { modelLine, type FactKind, type UnitFact } from './unit-facts'

export interface ChecklistSource {
  label: string
  url: string
  date: string | null
}

export interface ChecklistItem {
  key: string
  /** What to do or look for. */
  text: string
  /** The builder or model a fact is limited to, if any. */
  appliesTo: string | null
  /** Null for a step that states no fact. */
  source: ChecklistSource | null
}

export interface ChecklistComponent {
  component: string
  makers: string[]
  /** One line per maker document: what it gives the appraiser. */
  documents: ChecklistItem[]
}

export interface ChecklistSection {
  key: 'identify' | 'components' | 'checks' | 'handling' | 'recalls'
  heading: string
  /** One line on what the section is for. */
  intro: string
  items: ChecklistItem[]
  /** Only on the components section. */
  components?: ChecklistComponent[]
}

export interface Checklist {
  unitType: string
  sections: ChecklistSection[]
  factCount: number
  componentCount: number
}

function appliesTo(f: UnitFact): string | null {
  const model = modelLine(f)
  if (!f.builder) return model
  return model ? `${f.builder} ${model}` : f.builder
}

function factItem(f: UnitFact): ChecklistItem {
  return {
    key: f.slug,
    text: f.fact,
    appliesTo: appliesTo(f),
    source: { label: f.source_label, url: f.source_url, date: f.source_date },
  }
}

function factsOfKind(facts: UnitFact[], kinds: FactKind[]): ChecklistItem[] {
  return facts
    .filter(f => kinds.includes(f.kind))
    .sort((a, b) => (a.builder === null ? -1 : b.builder === null ? 1 : a.builder.localeCompare(b.builder)) || a.slug.localeCompare(b.slug))
    .map(factItem)
}

/**
 * Build the checklist for one unit type. Facts and rows for other unit
 * types are ignored, so the caller can pass everything it has.
 */
export function buildChecklist(unitType: string, facts: UnitFact[], components: UnitComponent[]): Checklist {
  const mine = facts.filter(f => f.unit_types.includes(unitType))
  const myRows = components.filter(c => c.unit_types.includes(unitType))

  const identify: ChecklistSection = {
    key: 'identify',
    heading: 'Identify the unit',
    intro: 'Find and photograph each plate and label before anything else. These locations come from the sources shown.',
    items: factsOfKind(mine, ['tag_location']),
  }

  const groups = groupComponents(myRows, unitType)
  const componentSection: ChecklistSection = {
    key: 'components',
    heading: 'Go through each part',
    intro: 'In the usual inspection order. For each part, record the maker, model and serial from its own plate, then check it against the maker documents listed.',
    items: factsOfKind(mine, ['build_spec', 'component']),
    components: groups.map(g => ({
      component: g.component,
      makers: g.makers,
      documents: g.rows.map(r => ({
        key: r.slug,
        text: r.note ?? r.title,
        appliesTo: [r.maker, r.models].filter(Boolean).join(' · ') || null,
        source: { label: r.title, url: r.source_url, date: r.source_date },
      })),
    })),
  }

  const checks: ChecklistSection = {
    key: 'checks',
    heading: 'Required checks and tests',
    intro: 'Ask for the latest record of each check. These requirements come from the sources shown.',
    items: factsOfKind(mine, ['testing']),
  }

  const handling: ChecklistSection = {
    key: 'handling',
    heading: 'Handling and storage',
    intro: 'Hazards and steps to follow while on or near the unit, from the sources shown.',
    items: factsOfKind(mine, ['handling']),
  }

  const recalls: ChecklistSection = {
    key: 'recalls',
    heading: 'Recalls',
    intro: 'Compare the unit with these recalls, then run its VIN through the public lookups at the end of this list.',
    items: factsOfKind(mine, ['recall']),
  }

  return {
    unitType,
    sections: [identify, componentSection, checks, handling, recalls],
    factCount: mine.length,
    componentCount: myRows.length,
  }
}

/** How many parts of the unit type have at least one maker document on the checklist. */
export function checklistCoverage(list: Checklist): { covered: number; total: number } {
  const parts = list.sections.find(s => s.key === 'components')?.components ?? []
  return { covered: parts.filter(p => p.documents.length > 0).length, total: (COMPONENTS_BY_UNIT_TYPE[list.unitType] ?? []).length }
}
