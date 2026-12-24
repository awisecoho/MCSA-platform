/** The checked-in draft facts (content/unit-facts/facts.json), used for builder names in search and in tests. */
import data from '../../../content/unit-facts/facts.json'
import type { UnitFact } from './unit-facts'

export const DRAFT_FACTS = (data as { facts: UnitFact[] }).facts
