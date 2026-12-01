ALTER TABLE public.page_views ADD COLUMN IF NOT EXISTS visit_id text;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS visit_id text;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS ref_code text;
CREATE INDEX IF NOT EXISTS page_views_visitor_created_idx ON public.page_views(visitor_hash, created_at);
CREATE INDEX IF NOT EXISTS analytics_events_ref_visit_idx ON public.analytics_events(ref_code, visit_id);
CREATE TABLE public.analytics_privacy_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
 retention_days integer CHECK (retention_days IN (30,90,180,365)),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.analytics_privacy_settings TO service_role;
ALTER TABLE public.analytics_privacy_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.analytics_privacy_settings(id,retention_days) VALUES (true,NULL);
CREATE FUNCTION public.prune_portfolio_history() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE days integer;
BEGIN
 SELECT retention_days INTO days FROM public.analytics_privacy_settings WHERE id=true;
 IF days IS NOT NULL THEN
  DELETE FROM public.page_views WHERE created_at < now() - make_interval(days => days);
  DELETE FROM public.analytics_events WHERE created_at < now() - make_interval(days => days);
 END IF;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.prune_portfolio_history() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER prune_views_after_insert AFTER INSERT ON public.page_views FOR EACH STATEMENT EXECUTE FUNCTION public.prune_portfolio_history();
CREATE TRIGGER prune_events_after_insert AFTER INSERT ON public.analytics_events FOR EACH STATEMENT EXECUTE FUNCTION public.prune_portfolio_history();
CREATE FUNCTION public.set_portfolio_retention(p_days integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count bigint := 0; e_count bigint := 0;
BEGIN
 IF p_days IS NOT NULL AND p_days NOT IN (30,90,180,365) THEN RAISE EXCEPTION 'Invalid retention period'; END IF;
 UPDATE public.analytics_privacy_settings SET retention_days=p_days,updated_at=now() WHERE id=true;
 IF p_days IS NOT NULL THEN
  DELETE FROM public.page_views WHERE created_at < now() - make_interval(days => p_days);
  GET DIAGNOSTICS v_count = ROW_COUNT;
  DELETE FROM public.analytics_events WHERE created_at < now() - make_interval(days => p_days);
  GET DIAGNOSTICS e_count = ROW_COUNT;
 END IF;
 RETURN jsonb_build_object('viewsDeleted',v_count,'eventsDeleted',e_count);
END $$;
REVOKE ALL ON FUNCTION public.set_portfolio_retention(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.set_portfolio_retention(integer) TO service_role;
CREATE FUNCTION public.portfolio_browser_counts(p_since timestamptz) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 WITH browsers AS (
 SELECT visitor_hash,min(created_at) AS first_seen,count(DISTINCT coalesce(visit_id,id::text)) AS visits
 FROM public.page_views WHERE path='/' AND visitor_hash IS NOT NULL AND visitor_hash<>'' GROUP BY visitor_hash
 ), selected AS (
 SELECT DISTINCT visitor_hash FROM public.page_views WHERE path='/' AND created_at >= p_since AND visitor_hash IS NOT NULL AND visitor_hash<>''
 ) SELECT jsonb_build_object('firstTime',count(*) FILTER(WHERE b.first_seen >= p_since AND b.visits=1),'returning',count(*) FILTER(WHERE b.first_seen < p_since OR b.visits>1)) FROM browsers b JOIN selected s USING(visitor_hash);
$$;
REVOKE ALL ON FUNCTION public.portfolio_browser_counts(timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.portfolio_browser_counts(timestamptz) TO service_role;