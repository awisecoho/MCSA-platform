-- Training records: quiz attempts and certificates of completion.
-- Run by hand with `npm run migrate`, like the earlier migrations.

-- Up Migration

CREATE TABLE mcsa_quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id text NOT NULL,
  course_slug text NOT NULL,
  quiz_version integer NOT NULL,
  score_percent integer NOT NULL CHECK (score_percent BETWEEN 0 AND 100),
  passed boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX mcsa_quiz_attempts_user_course_idx ON mcsa_quiz_attempts (clerk_id, course_slug, created_at DESC);

CREATE TABLE mcsa_completion_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_number text NOT NULL UNIQUE,
  clerk_id text NOT NULL,
  course_slug text NOT NULL,
  course_title text NOT NULL,
  recipient_name text NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  UNIQUE (clerk_id, course_slug)
);

-- Down Migration

DROP TABLE mcsa_completion_certificates;
DROP TABLE mcsa_quiz_attempts;
