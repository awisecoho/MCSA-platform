# Course review against the content rules

Reviewed December 23, 2026, from the course text in the database (11 published courses; MCSA-201 is hidden).
The rules: national scope, reference only, facts come from public sources with a link and the date checked,
facts are kept apart from field tips, nothing is invented, and the site says "certificate of completion",
never "certification".

## Findings that apply to every course

- **No sources.** None of the course modules links to a source. Every fact needs a public source with the date it was checked, or it should be moved under a field tip heading.
- **Figures given as standards.** Many modules give dollar amounts, percentages and labor hours as if they were fixed standards. Each one needs a source, or should be labeled as a worked example or a field tip.
- **"MCSA standards" wording.** Several modules describe "MCSA standards" and "MCSA reasonableness ranges". Andy to decide whether that wording fits a reference library, or whether it should read as recommended practice.
- **Certification wording.** The word appears only where it means a repair shop's or a manufacturer's certification, which is fine. No course promises an MCSA certification.

## Course by course

| Course | What to fix |
| --- | --- |
| MCSA-101 Introduction | Source or relabel the $340,000 example. The knowledge check is the base for the draft quiz in `src/lib/training/quizzes.ts`. |
| MCSA-102 Vehicle classification | Source the PIU versus retail Explorer comparison and the $150 figure. |
| MCSA-103 Documentation and photos | Add sources; anything that is field practice can move under field tips. |
| MCSA-104 Labor control | Source or relabel the labor amounts and the 75% figure; the "reasonableness ranges" need a basis or a field tip label. |
| MCSA-105 Valuation | The valuation bands by component are the largest set of unsourced figures. Each band needs a source or should be shown as an example. |
| MCSA-106 Repair facility selection | Link the manufacturer certification programs it describes. |
| MCSA-107 Police vehicles | Source or relabel the scenario figures ($200 to $3,825). |
| MCSA-108 Ambulance | Source the $250,000 figure and the vehicle type definitions (Type I, II, III). |
| MCSA-109 Fire apparatus | Link the NFPA standards it cites. One passage is specific to Pennsylvania; widen it or mark it as a state example. |
| MCSA-110 Municipal fleet | Add sources for equipment descriptions. |
| MCSA-301 File compliance | Check that its checklist matches the file review checklist in the admin area. |

## Next steps

1. Andy picks which courses to fix first.
2. For each, Claude drafts a rewrite with sources from public pages and puts it in front of Andy before anything changes in the database.
3. Quizzes are drafted from each course's knowledge check and stay in draft until Andy marks them live.
