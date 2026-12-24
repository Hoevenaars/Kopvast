-- IP-gebaseerde loginblokkade en audit. Alleen server-side via service role.
-- Niet toepassen zonder expliciete goedkeuring.

CREATE TABLE IF NOT EXISTS public.kopvast_auth_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  ip_address text NOT NULL,
  email text,
  surface text NOT NULL,
  method text NOT NULL,
  outcome text NOT NULL,
  detail text
);

CREATE INDEX IF NOT EXISTS kopvast_auth_events_ip_created_idx
  ON public.kopvast_auth_events (ip_address, created_at DESC);

CREATE INDEX IF NOT EXISTS kopvast_auth_events_created_idx
  ON public.kopvast_auth_events (created_at DESC);

CREATE TABLE IF NOT EXISTS public.kopvast_auth_lockouts (
  ip_address text PRIMARY KEY,
  locked_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz NOT NULL,
  failure_count integer NOT NULL DEFAULT 3,
  email text,
  surface text,
  alert_claimed_at timestamptz,
  alert_sent_at timestamptz
);

CREATE INDEX IF NOT EXISTS kopvast_auth_lockouts_until_idx
  ON public.kopvast_auth_lockouts (locked_until);

ALTER TABLE public.kopvast_auth_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kopvast_auth_lockouts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.kopvast_auth_events FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.kopvast_auth_lockouts FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.kopvast_auth_events TO service_role;
GRANT ALL ON TABLE public.kopvast_auth_lockouts TO service_role;

CREATE OR REPLACE FUNCTION public.kopvast_auth_guard(
  p_action text,
  p_ip text,
  p_email text DEFAULT NULL,
  p_surface text DEFAULT 'login',
  p_method text DEFAULT 'password',
  p_detail text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := now();
  v_lock public.kopvast_auth_lockouts%ROWTYPE;
  v_failures integer := 0;
  v_locked boolean := false;
  v_should_alert boolean := false;
  v_window interval := interval '15 minutes';
  v_lock_for interval := interval '60 minutes';
BEGIN
  IF p_ip IS NULL OR length(trim(p_ip)) = 0 THEN
    RAISE EXCEPTION 'ip required';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('kopvast-auth:' || p_ip));

  SELECT * INTO v_lock
  FROM public.kopvast_auth_lockouts
  WHERE ip_address = p_ip
  FOR UPDATE;

  IF FOUND AND v_lock.locked_until <= v_now THEN
    DELETE FROM public.kopvast_auth_lockouts WHERE ip_address = p_ip;
    v_lock := NULL;
  END IF;

  IF p_action = 'status' THEN
    IF v_lock.ip_address IS NOT NULL AND v_lock.locked_until > v_now THEN
      RETURN jsonb_build_object(
        'ok', true,
        'locked', true,
        'locked_until', v_lock.locked_until,
        'should_alert', false
      );
    END IF;
    RETURN jsonb_build_object('ok', true, 'locked', false, 'should_alert', false);
  END IF;

  IF p_action = 'success' OR p_action = 'event' THEN
    INSERT INTO public.kopvast_auth_events (ip_address, email, surface, method, outcome, detail)
    VALUES (
      p_ip,
      p_email,
      COALESCE(p_surface, 'login'),
      COALESCE(p_method, 'password'),
      CASE WHEN p_action = 'success' THEN 'success' ELSE COALESCE(p_detail, 'event') END,
      p_detail
    );
    RETURN jsonb_build_object(
      'ok', true,
      'locked', v_lock.ip_address IS NOT NULL AND v_lock.locked_until > v_now,
      'locked_until', v_lock.locked_until,
      'should_alert', false
    );
  END IF;

  IF p_action <> 'failure' THEN
    RAISE EXCEPTION 'unknown action';
  END IF;

  INSERT INTO public.kopvast_auth_events (ip_address, email, surface, method, outcome, detail)
  VALUES (p_ip, p_email, COALESCE(p_surface, 'login'), COALESCE(p_method, 'password'), 'failure', p_detail);

  IF v_lock.ip_address IS NOT NULL AND v_lock.locked_until > v_now THEN
    RETURN jsonb_build_object(
      'ok', true,
      'locked', true,
      'locked_until', v_lock.locked_until,
      'should_alert', false
    );
  END IF;

  SELECT count(*) INTO v_failures
  FROM public.kopvast_auth_events
  WHERE ip_address = p_ip
    AND outcome = 'failure'
    AND created_at > v_now - v_window;

  IF v_failures >= 3 THEN
    INSERT INTO public.kopvast_auth_lockouts (
      ip_address, locked_at, locked_until, failure_count, email, surface, alert_claimed_at
    ) VALUES (
      p_ip, v_now, v_now + v_lock_for, v_failures, p_email, p_surface, v_now
    )
    ON CONFLICT (ip_address) DO UPDATE
      SET locked_at = EXCLUDED.locked_at,
          locked_until = EXCLUDED.locked_until,
          failure_count = EXCLUDED.failure_count,
          email = EXCLUDED.email,
          surface = EXCLUDED.surface,
          alert_claimed_at = COALESCE(public.kopvast_auth_lockouts.alert_claimed_at, EXCLUDED.alert_claimed_at),
          alert_sent_at = public.kopvast_auth_lockouts.alert_sent_at
    RETURNING * INTO v_lock;

    v_locked := true;
    v_should_alert := v_lock.alert_sent_at IS NULL;

    INSERT INTO public.kopvast_auth_events (ip_address, email, surface, method, outcome, detail)
    VALUES (p_ip, p_email, COALESCE(p_surface, 'login'), 'lockout', 'lockout', v_lock.locked_until::text);
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'locked', v_locked,
    'locked_until', CASE WHEN v_locked THEN v_lock.locked_until ELSE NULL END,
    'should_alert', v_should_alert,
    'failure_count', v_failures
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.kopvast_auth_mark_alert_sent(p_ip text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.kopvast_auth_lockouts
  SET alert_sent_at = now()
  WHERE ip_address = p_ip
    AND alert_sent_at IS NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.kopvast_auth_guard(text, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.kopvast_auth_mark_alert_sent(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.kopvast_auth_guard(text, text, text, text, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.kopvast_auth_mark_alert_sent(text) TO service_role;
