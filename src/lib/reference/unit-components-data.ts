/** The checked-in draft component rows (content/unit-components/components.json), used for maker names in search and in tests. */
import data from '../../../content/unit-components/components.json'
import type { UnitComponent } from './unit-components'

export const DRAFT_COMPONENTS = (data as { components: UnitComponent[] }).components
