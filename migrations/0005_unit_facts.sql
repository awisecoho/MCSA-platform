-- Builder and model facts per unit type: where tags and plates are, build
-- specs, components, required tests and recalls. Every fact carries the
-- public source it came from and the date someone checked it. Facts start
-- as drafts and show on /find only after an admin publishes them.
-- Run by hand with `npm run migrate`, like the earlier migrations.

-- Up Migration

CREATE TABLE mcsa_unit_facts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,80}$'),
  unit_types text[] NOT NULL CHECK (cardinality(unit_types) > 0),
  builder text CHECK (builder IS NULL OR length(builder) BETWEEN 1 AND 80),
  model text CHECK (model IS NULL OR length(model) BETWEEN 1 AND 160),
  model_years text CHECK (model_years IS NULL OR length(model_years) BETWEEN 1 AND 40),
  kind text NOT NULL CHECK (kind IN ('tag_location', 'build_spec', 'component', 'testing', 'handling', 'recall')),
  fact text NOT NULL CHECK (length(fact) BETWEEN 10 AND 1000),
  source_label text NOT NULL CHECK (length(source_label) BETWEEN 3 AND 200),
  source_url text NOT NULL CHECK (source_url ~ '^https://'),
  source_date text CHECK (source_date IS NULL OR length(source_date) <= 80),
  checked_on date NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  reviewed_on date,
  published_by text,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status = 'draft' OR (reviewed_on IS NOT NULL AND published_at IS NOT NULL))
);
CREATE INDEX mcsa_unit_facts_types_idx ON mcsa_unit_facts USING gin (unit_types);
CREATE INDEX mcsa_unit_facts_builder_idx ON mcsa_unit_facts (lower(builder));
CREATE INDEX mcsa_unit_facts_status_idx ON mcsa_unit_facts (status);

-- Down Migration

DROP TABLE mcsa_unit_facts;
