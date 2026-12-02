-- Baseline: production schema of Neon project MCSA (royal-thunder-51611794),
-- branch `production`, captured 2026-12-01 from pg_catalog.
-- Every statement is idempotent, so this runs safely against the existing
-- production database (no-op) and builds a fresh database from scratch.

-- Up Migration

CREATE TABLE IF NOT EXISTS mcsa_activity_log (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  clerk_id text,
  resource_id uuid,
  event_type text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mcsa_certifications (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  clerk_id text NOT NULL,
  cert_number text NOT NULL,
  course_id uuid,
  issued_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mcsa_claim_exports (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  package_id uuid NOT NULL,
  clerk_id text NOT NULL,
  export_type text NOT NULL,
  file_url text,
  watermarked boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mcsa_claim_packages (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  clerk_id text NOT NULL,
  claim_number text,
  carrier_name text,
  adjuster_name text,
  municipality_name text,
  department text,
  loss_date date,
  inspection_date date,
  loss_type text,
  loss_location text,
  contact_person text,
  contact_phone text,
  unit_type text,
  tier text,
  year integer,
  make text,
  model text,
  vin text,
  mileage numeric,
  hours numeric,
  unit_number text,
  in_service_status text,
  specialty_body_manufacturer text,
  specialty_body_serial text,
  file_status text DEFAULT 'Draft'::text,
  risk_flags jsonb DEFAULT '[]'::jsonb,
  form_data jsonb DEFAULT '{}'::jsonb,
  compliance_score text,
  missing_items text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mcsa_component_inventory_items (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  package_id uuid NOT NULL,
  component_name text NOT NULL,
  system_category text,
  oem_aftermarket text,
  condition text,
  recommendation text,
  documentation_needed text,
  notes text,
  sort_order integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS mcsa_course_categories (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  slug text NOT NULL,
  description text,
  order_index integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS mcsa_courses (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  category_id uuid,
  course_code text NOT NULL,
  slug text NOT NULL,
  title text NOT NULL,
  description text,
  level text,
  duration_hours numeric(4,1) DEFAULT 1.5,
  is_published boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mcsa_enrollments (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  clerk_id text NOT NULL,
  course_id uuid,
  progress_percent integer DEFAULT 0,
  completed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mcsa_membership_plans (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  slug text NOT NULL,
  name text NOT NULL,
  price_monthly integer NOT NULL,
  price_annual integer,
  features jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS mcsa_memberships (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  clerk_id text NOT NULL,
  plan_id uuid,
  status text DEFAULT 'active'::text,
  current_period_start timestamp with time zone,
  current_period_end timestamp with time zone,
  stripe_subscription_id text,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mcsa_module_progress (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  enrollment_id uuid,
  module_id uuid,
  completed boolean DEFAULT false,
  completed_at timestamp with time zone
);

CREATE TABLE IF NOT EXISTS mcsa_modules (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  course_id uuid,
  title text NOT NULL,
  content text,
  duration_minutes integer DEFAULT 20,
  order_index integer DEFAULT 0,
  is_preview boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mcsa_photo_checklist_items (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  package_id uuid NOT NULL,
  photo_item text NOT NULL,
  status text DEFAULT 'Missing'::text,
  missing_reason text,
  notes text,
  sort_order integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS mcsa_profiles (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  clerk_id text NOT NULL,
  email text NOT NULL,
  first_name text,
  last_name text,
  role text DEFAULT 'member'::text NOT NULL,
  organization text,
  job_title text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mcsa_resources (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  title text NOT NULL,
  description text,
  resource_type text,
  access_level text DEFAULT 'free'::text,
  file_url text,
  external_url text,
  created_at timestamp with time zone DEFAULT now(),
  url text,
  type text,
  category text,
  course_slug text,
  source_name text
);

CREATE TABLE IF NOT EXISTS mcsa_testers (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  clerk_id text,
  email text NOT NULL,
  first_name text,
  last_name text,
  organization text,
  notes text,
  invited_by text,
  status text DEFAULT 'invited'::text,
  expires_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Constraints (primary keys, unique, checks, then foreign keys)

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_activity_log_pkey') THEN
    ALTER TABLE mcsa_activity_log ADD CONSTRAINT mcsa_activity_log_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_certifications_pkey') THEN
    ALTER TABLE mcsa_certifications ADD CONSTRAINT mcsa_certifications_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_claim_exports_pkey') THEN
    ALTER TABLE mcsa_claim_exports ADD CONSTRAINT mcsa_claim_exports_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_claim_packages_pkey') THEN
    ALTER TABLE mcsa_claim_packages ADD CONSTRAINT mcsa_claim_packages_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_component_inventory_items_pkey') THEN
    ALTER TABLE mcsa_component_inventory_items ADD CONSTRAINT mcsa_component_inventory_items_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_course_categories_pkey') THEN
    ALTER TABLE mcsa_course_categories ADD CONSTRAINT mcsa_course_categories_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_courses_pkey') THEN
    ALTER TABLE mcsa_courses ADD CONSTRAINT mcsa_courses_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_enrollments_pkey') THEN
    ALTER TABLE mcsa_enrollments ADD CONSTRAINT mcsa_enrollments_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_membership_plans_pkey') THEN
    ALTER TABLE mcsa_membership_plans ADD CONSTRAINT mcsa_membership_plans_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_memberships_pkey') THEN
    ALTER TABLE mcsa_memberships ADD CONSTRAINT mcsa_memberships_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_module_progress_pkey') THEN
    ALTER TABLE mcsa_module_progress ADD CONSTRAINT mcsa_module_progress_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_modules_pkey') THEN
    ALTER TABLE mcsa_modules ADD CONSTRAINT mcsa_modules_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_photo_checklist_items_pkey') THEN
    ALTER TABLE mcsa_photo_checklist_items ADD CONSTRAINT mcsa_photo_checklist_items_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_profiles_pkey') THEN
    ALTER TABLE mcsa_profiles ADD CONSTRAINT mcsa_profiles_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_resources_pkey') THEN
    ALTER TABLE mcsa_resources ADD CONSTRAINT mcsa_resources_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_testers_pkey') THEN
    ALTER TABLE mcsa_testers ADD CONSTRAINT mcsa_testers_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_certifications_cert_number_key') THEN
    ALTER TABLE mcsa_certifications ADD CONSTRAINT mcsa_certifications_cert_number_key UNIQUE (cert_number);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_course_categories_slug_key') THEN
    ALTER TABLE mcsa_course_categories ADD CONSTRAINT mcsa_course_categories_slug_key UNIQUE (slug);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_courses_course_code_key') THEN
    ALTER TABLE mcsa_courses ADD CONSTRAINT mcsa_courses_course_code_key UNIQUE (course_code);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_courses_slug_key') THEN
    ALTER TABLE mcsa_courses ADD CONSTRAINT mcsa_courses_slug_key UNIQUE (slug);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_enrollments_clerk_id_course_id_key') THEN
    ALTER TABLE mcsa_enrollments ADD CONSTRAINT mcsa_enrollments_clerk_id_course_id_key UNIQUE (clerk_id, course_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_membership_plans_slug_key') THEN
    ALTER TABLE mcsa_membership_plans ADD CONSTRAINT mcsa_membership_plans_slug_key UNIQUE (slug);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_module_progress_enrollment_id_module_id_key') THEN
    ALTER TABLE mcsa_module_progress ADD CONSTRAINT mcsa_module_progress_enrollment_id_module_id_key UNIQUE (enrollment_id, module_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_profiles_clerk_id_key') THEN
    ALTER TABLE mcsa_profiles ADD CONSTRAINT mcsa_profiles_clerk_id_key UNIQUE (clerk_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_profiles_email_key') THEN
    ALTER TABLE mcsa_profiles ADD CONSTRAINT mcsa_profiles_email_key UNIQUE (email);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_testers_email_key') THEN
    ALTER TABLE mcsa_testers ADD CONSTRAINT mcsa_testers_email_key UNIQUE (email);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_courses_level_check') THEN
    ALTER TABLE mcsa_courses ADD CONSTRAINT mcsa_courses_level_check CHECK ((level = ANY (ARRAY['Beginner'::text, 'Intermediate'::text, 'Advanced'::text, 'Certification'::text])));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_memberships_status_check') THEN
    ALTER TABLE mcsa_memberships ADD CONSTRAINT mcsa_memberships_status_check CHECK ((status = ANY (ARRAY['active'::text, 'cancelled'::text, 'expired'::text])));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_profiles_role_check') THEN
    ALTER TABLE mcsa_profiles ADD CONSTRAINT mcsa_profiles_role_check CHECK ((role = ANY (ARRAY['member'::text, 'admin'::text])));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_resources_access_level_check') THEN
    ALTER TABLE mcsa_resources ADD CONSTRAINT mcsa_resources_access_level_check CHECK ((access_level = ANY (ARRAY['free'::text, 'member'::text])));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_certifications_clerk_id_fkey') THEN
    ALTER TABLE mcsa_certifications ADD CONSTRAINT mcsa_certifications_clerk_id_fkey FOREIGN KEY (clerk_id) REFERENCES mcsa_profiles(clerk_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_certifications_course_id_fkey') THEN
    ALTER TABLE mcsa_certifications ADD CONSTRAINT mcsa_certifications_course_id_fkey FOREIGN KEY (course_id) REFERENCES mcsa_courses(id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_claim_exports_package_id_fkey') THEN
    ALTER TABLE mcsa_claim_exports ADD CONSTRAINT mcsa_claim_exports_package_id_fkey FOREIGN KEY (package_id) REFERENCES mcsa_claim_packages(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_component_inventory_items_package_id_fkey') THEN
    ALTER TABLE mcsa_component_inventory_items ADD CONSTRAINT mcsa_component_inventory_items_package_id_fkey FOREIGN KEY (package_id) REFERENCES mcsa_claim_packages(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_courses_category_id_fkey') THEN
    ALTER TABLE mcsa_courses ADD CONSTRAINT mcsa_courses_category_id_fkey FOREIGN KEY (category_id) REFERENCES mcsa_course_categories(id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_enrollments_clerk_id_fkey') THEN
    ALTER TABLE mcsa_enrollments ADD CONSTRAINT mcsa_enrollments_clerk_id_fkey FOREIGN KEY (clerk_id) REFERENCES mcsa_profiles(clerk_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_enrollments_course_id_fkey') THEN
    ALTER TABLE mcsa_enrollments ADD CONSTRAINT mcsa_enrollments_course_id_fkey FOREIGN KEY (course_id) REFERENCES mcsa_courses(id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_memberships_clerk_id_fkey') THEN
    ALTER TABLE mcsa_memberships ADD CONSTRAINT mcsa_memberships_clerk_id_fkey FOREIGN KEY (clerk_id) REFERENCES mcsa_profiles(clerk_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_memberships_plan_id_fkey') THEN
    ALTER TABLE mcsa_memberships ADD CONSTRAINT mcsa_memberships_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES mcsa_membership_plans(id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_module_progress_enrollment_id_fkey') THEN
    ALTER TABLE mcsa_module_progress ADD CONSTRAINT mcsa_module_progress_enrollment_id_fkey FOREIGN KEY (enrollment_id) REFERENCES mcsa_enrollments(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_module_progress_module_id_fkey') THEN
    ALTER TABLE mcsa_module_progress ADD CONSTRAINT mcsa_module_progress_module_id_fkey FOREIGN KEY (module_id) REFERENCES mcsa_modules(id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_modules_course_id_fkey') THEN
    ALTER TABLE mcsa_modules ADD CONSTRAINT mcsa_modules_course_id_fkey FOREIGN KEY (course_id) REFERENCES mcsa_courses(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mcsa_photo_checklist_items_package_id_fkey') THEN
    ALTER TABLE mcsa_photo_checklist_items ADD CONSTRAINT mcsa_photo_checklist_items_package_id_fkey FOREIGN KEY (package_id) REFERENCES mcsa_claim_packages(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Indexes (duplicates kept as they exist in production; clean up in a later migration)

CREATE INDEX IF NOT EXISTS idx_claim_pkgs_clerk ON public.mcsa_claim_packages USING btree (clerk_id);
CREATE INDEX IF NOT EXISTS idx_comp_pkg ON public.mcsa_component_inventory_items USING btree (package_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_clerk ON public.mcsa_enrollments USING btree (clerk_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_clerk_id ON public.mcsa_enrollments USING btree (clerk_id);
CREATE INDEX IF NOT EXISTS idx_modules_course ON public.mcsa_modules USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_modules_course_id ON public.mcsa_modules USING btree (course_id);
CREATE INDEX IF NOT EXISTS idx_photo_pkg ON public.mcsa_photo_checklist_items USING btree (package_id);
CREATE INDEX IF NOT EXISTS idx_profiles_clerk ON public.mcsa_profiles USING btree (clerk_id);
CREATE INDEX IF NOT EXISTS idx_profiles_clerk_id ON public.mcsa_profiles USING btree (clerk_id);
CREATE INDEX IF NOT EXISTS idx_progress_enroll ON public.mcsa_module_progress USING btree (enrollment_id);
CREATE INDEX IF NOT EXISTS idx_progress_enrollment_id ON public.mcsa_module_progress USING btree (enrollment_id);

-- Down Migration
-- Intentionally empty: the baseline is never rolled back.

