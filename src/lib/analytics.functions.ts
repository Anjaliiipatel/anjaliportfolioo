import { createServerFn } from "@tanstack/react-start";
import { buildInsights, type AnalyticsInsights } from './analytics-insights';
import resume from '@/assets/resume.pdf.asset.json';
import headshot from '@/assets/headshot.png.asset.json';
import { linkOutcomes, weeklyComparison, validRetention, retentionCutoff } from './analytics-followup';

export type RecentVisit = {
  created_at: string;
  path: string;
  city: string | null;
  region: string | null;
  country: string | null;
  org: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  referrer: string | null;
  timezone: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  link_label: string | null;
};

export type PeriodCompare = {
  totalViews: number;
  uniqueVisitors: number;
};

export type AnalyticsSummary = {
  totalViews: number;
  uniqueVisitors: number;
  prevPeriod: PeriodCompare;
  byDay: Array<{ day: string; views: number }>;
  topPaths: Array<{ path: string; views: number }>;
  topReferrers: Array<{ referrer: string; views: number }>;
  byDevice: Array<{ device: string; views: number }>;
  byBrowser: Array<{ browser: string; views: number }>;
  byOS: Array<{ os: string; views: number }>;
  byCountry: Array<{ country: string; views: number }>;
  byOrg: Array<{ org: string; views: number }>;
  byLocation: Array<{ location: string; views: number }>;
  byLanguage: Array<{ language: string; views: number }>;
  byTimezone: Array<{ timezone: string; views: number }>;
  byHour: Array<{ hour: number; views: number }>;
  byUtmSource: Array<{ source: string; views: number }>;
  byUtmMedium: Array<{ medium: string; views: number }>;
  byUtmCampaign: Array<{ campaign: string; views: number }>;
  events: Array<{ name: string; count: number }>;
  recent: RecentVisit[];
  insights: AnalyticsInsights;
  truncated: boolean;
  weekly: ReturnType<typeof weeklyComparison>;
  browsers: { firstTime: number; returning: number };
};

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const verifyAdminPassword = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string }) => data)
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const expected = process.env['ANALYTICS_DASHBOARD_TOKEN'] ?? "";
    if (!expected) throw new Error("Admin password is not configured.");
    return { ok: timingSafeEqual(String(data.password ?? ""), expected) };
  });

export const getAnalyticsSummary = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string; days?: number }) => data)
  .handler(async ({ data }): Promise<AnalyticsSummary> => {
    const expected = process.env['ANALYTICS_DASHBOARD_TOKEN'] ?? "";
    if (!expected || !timingSafeEqual(String(data.password ?? ""), expected)) {
      throw new Error("Incorrect password.");
    }

    const days = Math.min(Math.max(data.days ?? 30, 1), 365);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const now = Date.now();
    const since = new Date(now - days * 24 * 60 * 60 * 1000).toISOString();
    const prevSince = new Date(now - 2 * days * 24 * 60 * 60 * 1000).toISOString();

    const weeklySince = new Date(now - 14 * 86400000).toISOString();
    const [viewsRes, prevViewsRes, eventsRes, linksRes, weeklyViews, weeklyEvents, browsers] = await Promise.all([
      supabaseAdmin
        .from("page_views")
        .select(
          "path,referrer,device,browser,os,country,region,city,org,language,screen_size,timezone,visitor_hash,created_at,utm_source,utm_medium,utm_campaign,ref_code",
        )
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(50000),
      supabaseAdmin
        .from("page_views")
        .select("visitor_hash,created_at")
        .gte("created_at", prevSince)
        .lt("created_at", since)
        .limit(50000),
      supabaseAdmin
        .from("analytics_events")
        .select("name,metadata,visitor_hash,created_at")
        .gte("created_at", since)
        .order('created_at', { ascending: false })
        .limit(50000),
      supabaseAdmin.from("tracked_links").select("code,label"),
      supabaseAdmin.from('page_views').select('created_at').eq('path', '/').gte('created_at', weeklySince).lt('created_at', new Date(now).toISOString()).limit(50000),
      supabaseAdmin.from('analytics_events').select('name,metadata,visitor_hash,created_at').in('name', ['resume_view', 'resume_download', 'contact_email_click', 'contact_linkedin_click', 'contact_github_click']).gte('created_at', weeklySince).limit(50000),
      supabaseAdmin.rpc('portfolio_browser_counts', { p_since: since }),
    ]);
    const linkLabels = new Map((linksRes.data ?? []).map((l) => [l.code, l.label]));

    if (viewsRes.error) throw new Error(viewsRes.error.message);
    if (prevViewsRes.error) throw new Error(prevViewsRes.error.message);
    if (eventsRes.error) throw new Error(eventsRes.error.message);
    if (linksRes.error || weeklyViews.error || weeklyEvents.error || browsers.error) throw new Error('Could not load complete analytics.');
    const browserData = browsers.data;
    if (!browserData || typeof browserData !== 'object' || Array.isArray(browserData)) throw new Error('Could not load visitor history.');

    const safe = viewsRes.data ?? [];
    const totalViews = safe.length;
    const uniqueVisitors = new Set(
      safe.map((r) => r.visitor_hash).filter(Boolean),
    ).size;

    const prevRows = prevViewsRes.data ?? [];
    const prevPeriod: PeriodCompare = {
      totalViews: prevRows.length,
      uniqueVisitors: new Set(prevRows.map((r) => r.visitor_hash).filter(Boolean)).size,
    };

    const bucket = <T extends string>(items: Array<T | null | undefined>) => {
      const m = new Map<string, number>();
      for (const it of items) {
        const k = (it ?? "unknown") as string;
        m.set(k, (m.get(k) ?? 0) + 1);
      }
      return [...m.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => ({ key: k, views: v }));
    };

    const dayMap = new Map<string, number>();
    const hourMap = new Map<number, number>();
    for (const r of safe) {
      const ts = r.created_at as string;
      dayMap.set(ts.slice(0, 10), (dayMap.get(ts.slice(0, 10)) ?? 0) + 1);
      const h = new Date(ts).getHours();
      hourMap.set(h, (hourMap.get(h) ?? 0) + 1);
    }
    const byDay = [...dayMap.entries()]
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([day, views]) => ({ day, views }));
    const byHour = Array.from({ length: 24 }, (_, h) => ({ hour: h, views: hourMap.get(h) ?? 0 }));

    const recent: RecentVisit[] = safe.slice(0, 50).map((r) => ({
      created_at: r.created_at as string,
      path: r.path as string,
      city: (r.city as string | null) ?? null,
      region: (r.region as string | null) ?? null,
      country: (r.country as string | null) ?? null,
      org: (r.org as string | null) ?? null,
      device: (r.device as string | null) ?? null,
      browser: (r.browser as string | null) ?? null,
      os: (r.os as string | null) ?? null,
      referrer: (r.referrer as string | null) ?? null,
      timezone: (r.timezone as string | null) ?? null,
      utm_source: (r.utm_source as string | null) ?? null,
      utm_medium: (r.utm_medium as string | null) ?? null,
      utm_campaign: (r.utm_campaign as string | null) ?? null,
      link_label: r.ref_code ? linkLabels.get(r.ref_code) ?? null : null,
    }));

    const eventRows = eventsRes.data ?? [];
    const eventCounts = bucket(eventRows.filter(r => !['engagement_sample', 'web_vital', 'site_error'].includes(r.name)).map((r) => r.name));

    return {
      totalViews,
      uniqueVisitors,
      prevPeriod,
      byDay,
      byHour,
      topPaths: bucket(safe.map((r) => r.path)).slice(0, 10).map((x) => ({ path: x.key, views: x.views })),
      topReferrers: bucket(
        safe.map((r) => {
          if (!r.referrer) return "direct";
          try { return new URL(r.referrer).hostname || "direct"; } catch { return "direct"; }
        }),
      ).slice(0, 10).map((x) => ({ referrer: x.key, views: x.views })),
      byDevice: bucket(safe.map((r) => r.device)).map((x) => ({ device: x.key, views: x.views })),
      byBrowser: bucket(safe.map((r) => r.browser)).map((x) => ({ browser: x.key, views: x.views })),
      byOS: bucket(safe.map((r) => r.os)).map((x) => ({ os: x.key, views: x.views })),
      byCountry: bucket(safe.map((r) => r.country)).slice(0, 10).map((x) => ({ country: x.key, views: x.views })),
      byOrg: bucket(safe.map((r) => {
        const o = (r.org as string | null) ?? "";
        return o && o.trim() ? o : null;
      })).slice(0, 15).map((x) => ({ org: x.key, views: x.views })),
      byLocation: bucket(
        safe.map((r) => {
          const city = (r.city as string | null) || "";
          const region = (r.region as string | null) || "";
          const country = (r.country as string | null) || "";
          const parts = [city, region, country].filter(Boolean);
          return parts.length ? parts.join(", ") : "unknown";
        }),
      ).slice(0, 15).map((x) => ({ location: x.key, views: x.views })),
      byLanguage: bucket(safe.map((r) => r.language)).slice(0, 10).map((x) => ({ language: x.key, views: x.views })),
      byTimezone: bucket(safe.map((r) => r.timezone)).slice(0, 10).map((x) => ({ timezone: x.key, views: x.views })),
      byUtmSource: bucket(safe.map((r) => r.utm_source)).slice(0, 10).map((x) => ({ source: x.key, views: x.views })),
      byUtmMedium: bucket(safe.map((r) => r.utm_medium)).slice(0, 10).map((x) => ({ medium: x.key, views: x.views })),
      byUtmCampaign: bucket(safe.map((r) => r.utm_campaign)).slice(0, 10).map((x) => ({ campaign: x.key, views: x.views })),
      events: eventCounts.map((x) => ({ name: x.key, count: x.views })),
      recent,
      insights: buildInsights(safe, eventRows, now),
      truncated: [safe, eventRows, weeklyViews.data ?? [], weeklyEvents.data ?? []].some(rows => rows.length === 50000),
      weekly: weeklyComparison(weeklyViews.data ?? [], weeklyEvents.data ?? [], now),
      browsers: { firstTime: Number(browserData['firstTime'] ?? 0), returning: Number(browserData['returning'] ?? 0) },
    };
  });

export type LinkHealth = { label: string; status: 'healthy' | 'broken' | 'unknown'; code: number | null };

export const checkPortfolioLinks = createServerFn({ method: 'POST' })
  .inputValidator((data: { password: string }) => data)
  .handler(async ({ data }): Promise<{ checkedAt: string; links: LinkHealth[] }> => {
    const expected = process.env['ANALYTICS_DASHBOARD_TOKEN'] ?? '';
    if (!expected || !timingSafeEqual(String(data.password ?? ''), expected)) throw new Error('Incorrect password.');
    const targets = [
      { label: 'Résumé PDF', url: new URL(resume.url, 'https://anjalipatel.app').href },
      { label: 'Headshot', url: new URL(headshot.url, 'https://anjalipatel.app').href },
      ...['aws-cloud-guardrail', 'aws-cloudtrail', 'cli_project_COMPLETE', 'Mini-EDR', 'secure-ics-system', 'llm-prompt-evaluation'].map(repo => ({ label: repo, url: `https://github.com/Anjaliiipatel/${repo}` })),
    ];
    const links = await Promise.all(targets.map(async target => {
      try {
        const res = await fetch(target.url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(8000) });
        const status: LinkHealth['status'] = res.ok ? 'healthy' : [404, 410].includes(res.status) ? 'broken' : 'unknown';
        return { label: target.label, status, code: res.status };
      } catch { return { label: target.label, status: 'unknown' as const, code: null }; }
    }));
    return { checkedAt: new Date().toISOString(), links };
  });

export type TrackedLink = { id: string; code: string; label: string; created_at: string; visits: number; lastVisit: string | null; resumeVisits: number; contactVisits: number; attributedVisits: number; truncated: boolean };

function assertPassword(password: unknown) {
  const expected = process.env['ANALYTICS_DASHBOARD_TOKEN'] ?? '';
  if (!expected || !timingSafeEqual(String(password ?? ''), expected)) throw new Error('Incorrect password.');
}

export const listTrackedLinks = createServerFn({ method: 'POST' })
  .inputValidator((data: { password: string }) => data)
  .handler(async ({ data }): Promise<TrackedLink[]> => {
    assertPassword(data.password);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const [links, views, events] = await Promise.all([
      supabaseAdmin.from('tracked_links').select('id,code,label,created_at').order('created_at', { ascending: false }),
      supabaseAdmin.from('page_views').select('ref_code,created_at,visitor_hash,visit_id').not('ref_code', 'is', null).order('created_at', { ascending: false }).limit(50000),
      supabaseAdmin.from('analytics_events').select('name,metadata,ref_code,visit_id,visitor_hash,created_at').not('ref_code', 'is', null).order('created_at', { ascending: false }).limit(50000),
    ]);
    if (links.error) throw new Error(links.error.message);
    if (views.error || events.error) throw new Error('Could not load link outcomes.');
    const outcomes = linkOutcomes(views.data ?? [], events.data ?? []);
    const stats = new Map<string, { visits: number; last: string }>();
    for (const v of views.data ?? []) {
      if (!v.ref_code) continue;
      const s = stats.get(v.ref_code);
      if (s) s.visits++; else stats.set(v.ref_code, { visits: 1, last: v.created_at });
    }
    return (links.data ?? []).map((l) => ({ ...l, visits: stats.get(l.code)?.visits ?? 0, lastVisit: stats.get(l.code)?.last ?? null,
      resumeVisits: outcomes.get(l.code)?.resumeVisits ?? 0, contactVisits: outcomes.get(l.code)?.contactVisits ?? 0,
      attributedVisits: new Set((views.data ?? []).filter(v => v.ref_code === l.code && v.visit_id).map(v => v.visit_id)).size,
      truncated: views.data?.length === 50000 || events.data?.length === 50000,
    }));
  });

export const createTrackedLink = createServerFn({ method: 'POST' })
  .inputValidator((data: { password: string; label: string }) => {
    const label = String(data.label ?? '').trim().slice(0, 80);
    if (!label) throw new Error('Give the link a label.');
    return { password: String(data.password ?? ''), label };
  })
  .handler(async ({ data }): Promise<{ ok: true }> => {
    assertPassword(data.password);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    const code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
    const { error } = await supabaseAdmin.from('tracked_links').insert({ code, label: data.label });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteTrackedLink = createServerFn({ method: 'POST' })
  .inputValidator((data: { password: string; id: string }) => data)
  .handler(async ({ data }): Promise<{ ok: true }> => {
    assertPassword(data.password);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.from('tracked_links').delete().eq('id', String(data.id));
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getAnalyticsPrivacy = createServerFn({ method: 'POST' })
  .inputValidator((data: { password: string }) => data)
  .handler(async ({ data }) => {
    assertPassword(data.password);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = await supabaseAdmin.from('analytics_privacy_settings').select('retention_days,updated_at').eq('id', true).single();
    if (result.error) throw new Error('Could not load privacy settings.');
    return result.data;
  });

export const setAnalyticsPrivacy = createServerFn({ method: 'POST' })
  .inputValidator((data: { password: string; days: number | null; confirmed: boolean }) => {
    if (!validRetention(data.days) || data.confirmed !== true) throw new Error('Confirm a valid retention choice.');
    return data;
  })
  .handler(async ({ data }) => {
    assertPassword(data.password);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const result = data.days === null
      ? await supabaseAdmin.from('analytics_privacy_settings').update({ retention_days: null, updated_at: new Date().toISOString() }).eq('id', true)
      : await supabaseAdmin.rpc('set_portfolio_retention', { p_days: data.days });
    if (result.error) throw new Error('Could not update retention.');
    return { ok: true };
  });

export const deleteOlderAnalytics = createServerFn({ method: 'POST' })
  .inputValidator((data: { password: string; days: number; confirmed: boolean }) => {
    if (!validRetention(data.days) || data.days === null || data.confirmed !== true) throw new Error('Confirm a valid cleanup period.');
    return data;
  })
  .handler(async ({ data }) => {
    assertPassword(data.password);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const cutoff = retentionCutoff(data.days);
    const results = await Promise.all([
      supabaseAdmin.from('page_views').delete().lt('created_at', cutoff),
      supabaseAdmin.from('analytics_events').delete().lt('created_at', cutoff),
    ]);
    if (results.some(r => r.error)) throw new Error('Cleanup did not fully finish. Please try again.');
    return { ok: true };
  });
