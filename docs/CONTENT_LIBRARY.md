# Content Library

The Content Library is the team's private workspace for training materials, templates, checklists and tools. Andy Wise and his appraisers write and review material here; nothing is visible to members or the public yet.

## Who can do what

| Action | Admin | Staff (appraisers) | Everyone else |
| --- | --- | --- | --- |
| View the library (all statuses) | Yes | Yes | No |
| Create and edit items, attach files | Yes | Yes | No |
| Submit for review | Yes | Yes | No |
| Publish, send back, archive, restore | Yes | No | No |
| Restore an old version, delete items | Yes | No | No |

Access comes from Clerk `publicMetadata`: `role: "admin"` for admins, `staff: true` for appraisers. The logic is `libraryAccess()` in `src/lib/auth.ts`.

### Giving an appraiser access

1. The appraiser signs up on the site.
2. An admin opens **Library → Team** (`/admin/library-team`), finds them, and turns the switch on.

The change is logged as `library_staff_granted` in `mcsa_activity_log`.

## Workflow

```
draft ──submit──▶ in_review ──publish──▶ published ──archive──▶ archived
  ▲                  │                                             │
  └──send back───────┘ (note required)                             │
  └───────────────────────restore to draft─────────────────────────┘
```

- Editing a published item is allowed; it stays published and the edit is logged with `edited_while_published`.
- Archived items cannot be edited until restored to draft.
- Rules live in one function, `transition()` in `src/lib/library/workflow.ts`.

## Versions

Every change to an item's content creates a new version. If two people edit the same item, the second save is refused with a "someone else saved" message instead of overwriting. Restoring an old version copies it forward as a new version, so nothing is ever lost.

## Files

- PDF, DOCX, XLSX, PNG, JPG; 25 MB maximum
- The file's contents must match its extension (a renamed `.exe` is refused)
- Stored privately in Neon Object Storage; downloads go through `/api/library/files/:id`, which checks access and redirects to a link that expires after 5 minutes

### Storage setup

1. In the Neon console, open the MCSA project → Storage, and create a **private** bucket (e.g. `mcsa-library`).
2. Create an access key for it.
3. In Vercel, add `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY` and `STORAGE_REGION` (`us-east-1`).

Until these are set, everything except uploads and downloads works; those return "File storage is not set up yet."

## Database migrations

The app now uses numbered SQL migrations in `migrations/`:

- `0001_baseline.sql` — the production schema as of 2026-12-01. It is idempotent, so running it on production changes nothing.
- `0002_content_library.sql` — the library tables.

```bash
# Always try on a Neon branch first
DATABASE_URL=<branch connection string> npm run migrate

# Then production
DATABASE_URL=<production connection string> npm run migrate

# New migration
npm run migrate:create -- my_change
```

Do not add new `CREATE TABLE` statements to API routes; add a migration instead.

## Starter content

```bash
DATABASE_URL=... OWNER_CLERK_ID=user_xxx npm run seed:library
```

Creates the first ten pre-inspection briefings from the MCSA Content Plan as Drafts, owned by the given user. Safe to re-run. The ten vehicle categories live in `src/lib/library/categories.ts`; the eight older categories stay valid there so existing drafts still open and save.

**Sources:** every entry must cite its sources and record the date they were checked before it is published. OEM procedures come only from public manufacturer sources; otherwise link to the source. Keep field advice under a "Field tip / best practice" heading, apart from facts.

## Activity log events

All in `mcsa_activity_log` with the item id in `resource_id`:

`library_item_created`, `library_item_updated`, `library_item_deleted`, `library_submit`, `library_publish`, `library_send_back`, `library_archive`, `library_restore_draft`, `library_version_restored`, `library_file_uploaded`, `library_file_downloaded`, `library_access_denied`, `library_staff_granted`, `library_staff_revoked`.

## Tests

```bash
npm test                                            # unit tests
TEST_DATABASE_URL=<throwaway db> npm test           # + SQL integration test
```

The integration test deletes all library rows in the database it runs against. Never point it at production.

## Code map

| Path | What |
| --- | --- |
| `src/lib/auth.ts` | `libraryAccess()`, staff flag |
| `src/lib/library/workflow.ts` | Status rules |
| `src/lib/library/repo.ts` | All library SQL |
| `src/lib/library/http.ts` | Route wrapper: access, logging, errors |
| `src/lib/library/schemas.ts` | Input validation |
| `src/lib/library/files.ts` | Upload checks |
| `src/lib/storage.ts` | Private file storage |
| `src/app/api/library/` | API routes |
| `src/app/library/` | Screens |
| `src/components/library/` | UI components |
| `src/app/admin/library-team/` | Team access screen |
