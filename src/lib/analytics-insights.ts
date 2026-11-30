import type { Json } from '@/integrations/supabase/types';

export type InsightEvent = { name: string; visitor_hash: string | null; created_at: string; metadata: Json | null };
export type InsightView = { visitor_hash: string | null; path: string };
const CONTACTS = ['contact_email_click', 'contact_linkedin_click', 'contact_github_click'];

function meta(event: InsightEvent): Record<string, Json | undefined> {
  const m = event.metadata;
  return m && typeof m === 'object' && !Array.isArray(m) ? m : {};
}
function number(value: Json | undefined, max: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0;
}

export function buildInsights(views: InsightView[], events: InsightEvent[], now = Date.now()) {
  const visitors = new Set(views.filter(v => v.path === '/').map(v => v.visitor_hash).filter(Boolean));
  const reached = (names: string[]) => new Set(events.filter(e => names.includes(e.name) && e.visitor_hash && visitors.has(e.visitor_hash)).map(e => e.visitor_hash)).size;
  const steps = [
    { label: 'Portfolio visitors', visitors: visitors.size },
    { label: 'Viewed or downloaded résumé', visitors: reached(['resume_view', 'resume_download']) },
    { label: 'Clicked résumé download', visitors: reached(['resume_download']) },
    { label: 'Clicked a contact link', visitors: reached(CONTACTS) },
  ].map(s => ({ ...s, rate: visitors.size ? Math.round(s.visitors / visitors.size * 1000) / 10 : 0 }));
  const weeklyResumeVisitors = new Set(events.filter(e => ['resume_view', 'resume_download'].includes(e.name) && Date.parse(e.created_at) >= now - 7 * 86400000 && e.visitor_hash).map(e => e.visitor_hash)).size;
  const projects = new Map<string, number>();
  const visits = new Map<string, { activeMs: number; depth: number }>();
  const sections = new Map<string, number>();
  const vitals = new Map<string, { metric: string; value: number; rating: string }>();
  const errors = new Map<string, { category: string; path: string; count: number; lastSeen: string }>();
  for (const e of events) {
    const m = meta(e);
    if (e.name === 'project_repo_click' && typeof m['project'] === 'string' && m['project'] !== 'profile') {
      const label = m['project'].slice(0, 160);
      projects.set(label, (projects.get(label) ?? 0) + 1);
    }
    if (e.name === 'engagement_sample' && typeof m['visit_id'] === 'string') {
      const id = m['visit_id'];
      const v = visits.get(id) ?? { activeMs: 0, depth: 0 };
      v.activeMs += number(m['active_ms'], 60000);
      v.depth = Math.max(v.depth, number(m['scroll_depth'], 100));
      visits.set(id, v);
      for (const section of ['top', 'about', 'projects', 'research', 'experience', 'leadership', 'skills', 'contact']) {
        sections.set(section, (sections.get(section) ?? 0) + number(m[`section_${section}`], 60000));
      }
    }
    if (e.name === 'web_vital' && typeof m['metric_id'] === 'string' && ['LCP', 'CLS', 'INP'].includes(String(m['metric']))) {
      const metric = String(m['metric']);
      const key = `${metric}:${m['metric_id']}`;
      const value = number(m['value'], metric === 'CLS' ? 100 : 120000);
      const old = vitals.get(key);
      if (!old || value >= old.value) vitals.set(key, { metric, value, rating: ['good', 'needs-improvement', 'poor'].includes(String(m['rating'])) ? String(m['rating']) : 'unknown' });
    }
    if (e.name === 'site_error' && typeof m['category'] === 'string') {
      const category = ['runtime', 'unhandled-rejection', 'resource'].includes(m['category']) ? m['category'] : 'runtime';
      const path = typeof m['resource_path'] === 'string' ? m['resource_path'].slice(0, 200) : '/';
      const key = `${category}:${path}`;
      const old = errors.get(key);
      errors.set(key, { category, path, count: (old?.count ?? 0) + 1, lastSeen: old && old.lastSeen > e.created_at ? old.lastSeen : e.created_at });
    }
  }
  const performance = ['LCP', 'CLS', 'INP'].map(metric => {
    const samples = [...vitals.values()].filter(v => v.metric === metric).sort((a, b) => a.value - b.value);
    const p75 = samples[Math.max(0, Math.ceil(samples.length * .75) - 1)]?.value ?? null;
    return { metric, p75, samples: samples.length, goodRate: samples.length ? Math.round(samples.filter(v => v.rating === 'good').length / samples.length * 100) : null };
  });
  const measured = [...visits.values()];
  return {
    interest: { steps, weeklyResumeVisitors },
    projects: [...projects].map(([project, clicks]) => ({ project, clicks })).sort((a, b) => b.clicks - a.clicks),
    engagement: {
      visits: measured.length,
      avgActiveSeconds: measured.length ? Math.round(measured.reduce((s, v) => s + v.activeMs, 0) / measured.length / 1000) : null,
      avgScrollDepth: measured.length ? Math.round(measured.reduce((s, v) => s + v.depth, 0) / measured.length) : null,
      depth: [25, 50, 75, 100].map(depth => ({ depth, visits: measured.filter(v => v.depth >= depth).length })),
      sections: [...sections].filter(([, ms]) => ms > 0).map(([section, ms]) => ({ section, seconds: Math.round(ms / 1000) })).sort((a, b) => b.seconds - a.seconds),
    },
    health: { performance, errors: [...errors.values()].sort((a, b) => b.lastSeen.localeCompare(a.lastSeen)), errorCount: [...errors.values()].reduce((s, e) => s + e.count, 0) },
  };
}

export type AnalyticsInsights = ReturnType<typeof buildInsights>;