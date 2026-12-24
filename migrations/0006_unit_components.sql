-- Component makers per unit type: for each part of a unit (front plow,
-- spreader controls, fire pump, aerial device and so on), the makers seen on
-- municipal units and a public document from each one: an owner's manual, a
-- parts list, a spec guide, a body builder book or a service bulletin. Every
-- row carries its link and the date it was found. source_status says whether
-- the document was opened and read ('read') or only found by search
-- ('found'). Rows start as drafts and show on /find only after an admin
-- publishes them. Run by hand with `npm run migrate`, like the earlier ones.

-- Up Migration

CREATE TABLE mcsa_unit_components (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,80}$'),
  unit_types text[] NOT NULL CHECK (cardinality(unit_types) > 0),
  component text NOT NULL CHECK (length(component) BETWEEN 2 AND 80),
  maker text CHECK (maker IS NULL OR length(maker) BETWEEN 1 AND 80),
  models text CHECK (models IS NULL OR length(models) BETWEEN 1 AND 300),
  resource_kind text NOT NULL CHECK (resource_kind IN ('manual', 'parts_catalog', 'spec_guide', 'body_builder', 'service_bulletin', 'price_list', 'product_page')),
  title text NOT NULL CHECK (length(title) BETWEEN 3 AND 200),
  source_url text NOT NULL CHECK (source_url ~ '^https://'),
  source_date text CHECK (source_date IS NULL OR length(source_date) <= 80),
  checked_on date NOT NULL,
  source_status text NOT NULL CHECK (source_status IN ('read', 'found')),
  note text CHECK (note IS NULL OR length(note) BETWEEN 10 AND 600),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  reviewed_on date,
  published_by text,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status = 'draft' OR (reviewed_on IS NOT NULL AND published_at IS NOT NULL))
);
CREATE INDEX mcsa_unit_components_types_idx ON mcsa_unit_components USING gin (unit_types);
CREATE INDEX mcsa_unit_components_maker_idx ON mcsa_unit_components (lower(maker));
CREATE INDEX mcsa_unit_components_status_idx ON mcsa_unit_components (status);

-- Down Migration

DROP TABLE mcsa_unit_components;
