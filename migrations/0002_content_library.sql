-- Content Library (Phase 2.0): team workspace for training materials,
-- templates and tools. Visibility defaults to 'staff' so nothing is
-- exposed outside the team until a later phase changes it on purpose.

-- Up Migration

CREATE TABLE mcsa_library_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text,
  item_type text NOT NULL CHECK (item_type IN
    ('module','guide','template','checklist','form','tool','reference')),
  category text NOT NULL,
  jurisdiction text NOT NULL DEFAULT 'ALL',
  tags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN
    ('draft','in_review','published','archived')),
  visibility text NOT NULL DEFAULT 'staff' CHECK (visibility IN
    ('staff','member','public')),
  owner_clerk_id text NOT NULL,
  current_version_id uuid,
  review_note text,
  search tsvector GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(title,'') || ' ' || coalesce(summary,''))
  ) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz,
  published_at timestamptz
);

CREATE TABLE mcsa_library_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES mcsa_library_items(id) ON DELETE CASCADE,
  version_number int NOT NULL,
  body_md text NOT NULL DEFAULT '',
  change_note text,
  created_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (item_id, version_number)
);

ALTER TABLE mcsa_library_items
  ADD CONSTRAINT mcsa_library_items_current_version_fk
  FOREIGN KEY (current_version_id) REFERENCES mcsa_library_versions(id);

CREATE TABLE mcsa_library_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES mcsa_library_items(id) ON DELETE CASCADE,
  version_id uuid REFERENCES mcsa_library_versions(id) ON DELETE SET NULL,
  storage_key text NOT NULL UNIQUE,
  filename text NOT NULL,
  mime_type text NOT NULL,
  size_bytes int NOT NULL,
  uploaded_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_library_items_search ON mcsa_library_items USING GIN (search);
CREATE INDEX idx_library_items_tags ON mcsa_library_items USING GIN (tags);
CREATE INDEX idx_library_items_status ON mcsa_library_items (status, item_type);
CREATE INDEX idx_library_files_item ON mcsa_library_files (item_id);

-- Down Migration

ALTER TABLE mcsa_library_items DROP CONSTRAINT mcsa_library_items_current_version_fk;
DROP TABLE mcsa_library_files;
DROP TABLE mcsa_library_versions;
DROP TABLE mcsa_library_items;
