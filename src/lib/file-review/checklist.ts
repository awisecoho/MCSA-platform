/**
 * Andy's file review checklist. A starting list: edit the wording or add
 * items here. Nothing a reviewer ticks is saved anywhere.
 */
import { LIBRARY_CATEGORIES } from '@/lib/library/categories'

export interface ChecklistItem { id: string; label: string; group: string }

/** Checks for every file, whatever the vehicle. */
export const COMMON_ITEMS: ChecklistItem[] = [
  { id: 'assignment-match', group: 'Assignment', label: 'Carrier assignment details match the file (claim number, insured, date of loss)' },
  { id: 'unit-type', group: 'Unit', label: 'Unit type on the file matches the vehicle in the photos' },
  { id: 'photos-overview', group: 'Photos', label: 'Overview photos of all four corners' },
  { id: 'photos-id', group: 'Photos', label: 'VIN or serial plate photo' },
  { id: 'photos-damage', group: 'Photos', label: 'Close-up photos of each damaged area' },
  { id: 'mileage', group: 'Mileage', label: 'Mileage or hours recorded, with a photo of the odometer or hour meter' },
  { id: 'valuation', group: 'Valuation', label: 'Valuation support attached when a value is reported' },
]

/** Extra checks by vehicle type. */
export const TYPE_ITEMS: Record<string, ChecklistItem[]> = {
  'passenger-auto': [
    { id: 'adas', group: 'Unit', label: 'Driver-assist sensors near the damage noted, and any calibration called out' },
  ],
  'electric-vehicles': [
    { id: 'hv-status', group: 'Unit', label: 'High-voltage battery condition and any warning lights noted' },
  ],
  'over-the-road-trucks': [
    { id: 'tractor-trailer', group: 'Unit', label: 'Tractor and trailer identified separately, each with its own unit details' },
  ],
  'recreational-vehicles': [
    { id: 'chassis-body', group: 'Unit', label: 'Chassis and house body identified separately' },
  ],
  'fire-apparatus': [
    { id: 'equipment', group: 'Unit', label: 'Mounted equipment listed (pump, aerial, tanks) and its condition noted' },
  ],
  'emergency-first-responder': [
    { id: 'emergency-package', group: 'Unit', label: 'Emergency equipment package listed (lights, siren, consoles, partitions)' },
  ],
  'municipal-equipment': [
    { id: 'hours', group: 'Mileage', label: 'Hour meter used where the unit has one' },
    { id: 'attachments', group: 'Unit', label: 'Attachments and working equipment listed' },
  ],
  buses: [
    { id: 'accessibility', group: 'Unit', label: 'Wheelchair lift or ramp noted and its condition' },
  ],
  'school-buses': [
    { id: 'accessibility', group: 'Unit', label: 'Wheelchair lift or ramp noted and its condition' },
    { id: 'safety-equipment', group: 'Unit', label: 'Stop arm and warning lights noted' },
  ],
  'heavy-equipment': [
    { id: 'hours', group: 'Mileage', label: 'Hour meter used where the unit has one' },
    { id: 'attachments', group: 'Unit', label: 'Attachments listed with serial numbers where shown' },
  ],
}

export const GROUP_ORDER = ['Assignment', 'Unit', 'Photos', 'Mileage', 'Valuation']

/** The full checklist for a vehicle type, grouped in a fixed order. */
export function checklistFor(category: string): { group: string; items: ChecklistItem[] }[] {
  const all = [...COMMON_ITEMS, ...(TYPE_ITEMS[category] ?? [])]
  return GROUP_ORDER
    .map(group => ({ group, items: all.filter(i => i.group === group) }))
    .filter(g => g.items.length > 0)
}

export const VEHICLE_TYPES = LIBRARY_CATEGORIES.map(c => ({ slug: c.slug as string, label: c.label as string }))
