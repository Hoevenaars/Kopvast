-- Cookieloze bezoekersmeting, funnel-events en leadattributie.
-- Additief. Bestaande aanvragen blijven onaangeroerd; nieuwe kolommen blijven leeg tot een nieuwe inzending.
-- Alleen service_role. Niet op productie toepassen vanuit deze PR.

ALTER TABLE public.inbound_leads
  ADD COLUMN IF NOT EXISTS attribution jsonb,
  ADD COLUMN IF NOT EXISTS attribution_capture text,
  ADD COLUMN IF NOT EXISTS acquisition_click_id uuid REFERENCES public.acquisition_click_links(id) ON DELETE SET NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'inbound_leads_attribution_chk') THEN
    ALTER TABLE public.inbound_leads
      ADD CONSTRAINT inbound_leads_attribution_chk
      CHECK (
        attribution IS NULL
        OR (jsonb_typeof(attribution) = 'object' AND octet_length(attribution::text) <= 4000)
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'inbound_leads_attribution_capture_chk') THEN
    ALTER TABLE public.inbound_leads
      ADD CONSTRAINT inbound_leads_attribution_capture_chk
      CHECK (
        attribution_capture IS NULL
        OR attribution_capture IN ('recorded', 'unavailable', 'rejected', 'manual')
      );
  END IF;
END $$;

COMMENT ON COLUMN public.inbound_leads.attribution IS
  'First- en last-touch van de aanvraag. NULL bij oudere leads. Wordt alleen gevuld zolang attribution_capture leeg is.';
COMMENT ON COLUMN public.inbound_leads.attribution_capture IS
  'recorded, unavailable, rejected of manual. NULL bij oudere leads.';

CREATE INDEX IF NOT EXISTS inbound_leads_acquisition_click_id_idx
  ON public.inbound_leads (acquisition_click_id)
  WHERE acquisition_click_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.kopvast_measurement_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  event text NOT NULL CHECK (event IN ('landing', 'page_view', 'cta_click', 'form_started', 'form_submitted')),
  visitor_id text NOT NULL CHECK (visitor_id ~ '^[0-9a-f]{64}$'),
  session_id text CHECK (session_id IS NULL OR char_length(session_id) BETWEEN 12 AND 80),
  path text CHECK (path IS NULL OR char_length(path) <= 200),
  lead_id uuid REFERENCES public.inbound_leads(id) ON DELETE SET NULL,
  attribution jsonb,
  idempotency_key text NOT NULL UNIQUE CHECK (char_length(idempotency_key) BETWEEN 8 AND 160),
  CONSTRAINT kopvast_measurement_events_size_chk CHECK (
    attribution IS NULL OR octet_length(attribution::text) <= 4000
  )
);

CREATE INDEX IF NOT EXISTS kopvast_measurement_events_created_idx
  ON public.kopvast_measurement_events (created_at DESC);
CREATE INDEX IF NOT EXISTS kopvast_measurement_events_visitor_idx
  ON public.kopvast_measurement_events (visitor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS kopvast_measurement_events_session_idx
  ON public.kopvast_measurement_events (session_id, event);

ALTER TABLE public.kopvast_measurement_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kopvast_measurement_events FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.kopvast_measurement_events FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.kopvast_measurement_events TO service_role;

CREATE OR REPLACE FUNCTION public.kopvast_record_measurement_event(
  p_event text,
  p_visitor_id text,
  p_session_id text,
  p_path text,
  p_lead_id uuid,
  p_attribution jsonb,
  p_idempotency_key text
) RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $measure$
DECLARE
  v_attr jsonb := p_attribution;
  v_session text := nullif(trim(coalesce(p_session_id, '')), '');
  v_path text := nullif(left(coalesce(p_path, ''), 200), '');
BEGIN
  IF p_event NOT IN ('landing', 'page_view', 'cta_click', 'form_started', 'form_submitted') THEN
    RETURN false;
  END IF;
  IF p_visitor_id IS NULL OR p_visitor_id !~ '^[0-9a-f]{64}$' THEN
    RETURN false;
  END IF;
  IF p_idempotency_key IS NULL OR char_length(p_idempotency_key) < 8 OR char_length(p_idempotency_key) > 160 THEN
    RETURN false;
  END IF;
  IF v_attr IS NOT NULL AND (jsonb_typeof(v_attr) IS DISTINCT FROM 'object' OR octet_length(v_attr::text) > 4000) THEN
    v_attr := NULL;
  END IF;
  IF v_session IS NOT NULL AND (char_length(v_session) < 12 OR char_length(v_session) > 80) THEN
    v_session := NULL;
  END IF;

  INSERT INTO public.kopvast_measurement_events (
    event, visitor_id, session_id, path, lead_id, attribution, idempotency_key
  ) VALUES (
    p_event, p_visitor_id, v_session, v_path, p_lead_id, v_attr, p_idempotency_key
  );

  DELETE FROM public.kopvast_measurement_events
  WHERE id IN (
    SELECT stale.id
    FROM public.kopvast_measurement_events stale
    WHERE stale.created_at < now() - interval '120 days'
    ORDER BY stale.created_at
    LIMIT 32
  );

  RETURN true;
EXCEPTION
  WHEN unique_violation THEN
    RETURN false;
END
$measure$;

REVOKE EXECUTE ON FUNCTION public.kopvast_record_measurement_event(text, text, text, text, uuid, jsonb, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.kopvast_record_measurement_event(text, text, text, text, uuid, jsonb, text)
  TO service_role;
