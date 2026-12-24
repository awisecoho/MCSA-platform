-- Private links to the client sample page, one per client.
-- Run by hand with `npm run migrate`, like the earlier migrations.

-- Up Migration

CREATE TABLE mcsa_client_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  label text NOT NULL CHECK (length(label) BETWEEN 1 AND 120),
  created_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  last_viewed_at timestamptz,
  view_count integer NOT NULL DEFAULT 0
);
CREATE INDEX mcsa_client_links_created_idx ON mcsa_client_links (created_at DESC);

-- Down Migration

DROP TABLE mcsa_client_links;
