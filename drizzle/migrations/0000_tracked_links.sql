CREATE TABLE public.tracked_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code ~ '^[a-z0-9]{6,16}$'),
  label text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 80),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.tracked_links TO service_role;
ALTER TABLE public.tracked_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS ref_code text CHECK (ref_code IS NULL OR ref_code ~ '^[a-z0-9]{6,16}$');