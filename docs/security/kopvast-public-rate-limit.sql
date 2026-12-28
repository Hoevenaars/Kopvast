-- Draft SQL. Generate the migration filename with Supabase CLI after local verification.
-- No deployment or production migration is authorized by this draft.
CREATE TABLE public.kopvast_public_rate_buckets (
  key_hash text NOT NULL CHECK (key_hash ~ '^[0-9a-f]{64}$'),
  surface text NOT NULL CHECK (surface IN ('aanvraag', 'scan')),
  count integer NOT NULL CHECK (count >= 1),
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (key_hash, surface)
);
CREATE INDEX kopvast_public_rate_buckets_expiry_idx ON public.kopvast_public_rate_buckets (expires_at);
ALTER TABLE public.kopvast_public_rate_buckets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.kopvast_public_rate_buckets FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.kopvast_public_rate_buckets TO service_role;

CREATE FUNCTION public.kopvast_public_rate_take(p_key text, p_surface text, p_max integer, p_seconds integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_expiry timestamptz;
BEGIN
  IF p_key IS NULL OR p_key !~ '^[0-9a-f]{64}$' OR p_surface IS NULL OR
     p_max IS NULL OR p_seconds IS NULL OR
     NOT ((p_surface = 'aanvraag' AND p_max = 10 AND p_seconds = 600)
       OR (p_surface = 'scan' AND p_max = 15 AND p_seconds = 600)) THEN
    RAISE EXCEPTION 'invalid rate request';
  END IF;
  -- Small, indexed, nonblocking cleanup on incoming activity. A separate verified
  -- maintenance run may remove expired rows even if the site is idle.
  DELETE FROM public.kopvast_public_rate_buckets b
  WHERE (b.key_hash, b.surface) IN (
    SELECT stale.key_hash, stale.surface
    FROM public.kopvast_public_rate_buckets stale
    WHERE stale.expires_at <= v_now - interval '24 hours'
    ORDER BY stale.expires_at LIMIT 32 FOR UPDATE SKIP LOCKED
  );
  INSERT INTO public.kopvast_public_rate_buckets AS b (key_hash, surface, count, expires_at)
  VALUES (p_key, p_surface, 1, v_now + make_interval(secs => p_seconds))
  ON CONFLICT (key_hash, surface) DO UPDATE
    SET count = CASE WHEN b.expires_at <= v_now THEN 1 ELSE b.count + 1 END,
        expires_at = CASE WHEN b.expires_at <= v_now THEN EXCLUDED.expires_at ELSE b.expires_at END
    WHERE b.expires_at <= v_now OR b.count < p_max
  RETURNING expires_at INTO v_expiry;
  IF FOUND THEN RETURN jsonb_build_object('allowed', true, 'retry_after', 0); END IF;
  SELECT expires_at INTO v_expiry FROM public.kopvast_public_rate_buckets
    WHERE key_hash = p_key AND surface = p_surface;
  RETURN jsonb_build_object('allowed', false,
    'retry_after', greatest(1, least(p_seconds, ceil(extract(epoch FROM v_expiry - clock_timestamp()))::int)));
END;
$$;
REVOKE ALL ON FUNCTION public.kopvast_public_rate_take(text,text,integer,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.kopvast_public_rate_take(text,text,integer,integer) TO service_role;
