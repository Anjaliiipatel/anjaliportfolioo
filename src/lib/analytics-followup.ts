import type { InsightEvent } from './analytics-insights';

export const RETENTION_OPTIONS = [30, 90, 180, 365] as const;
export function validRetention(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && RETENTION_OPTIONS.some(days => days === value));
}
export function retentionCutoff(days: number, now = Date.now()) {
  if (!validRetention(days)) throw new Error('Invalid retention period.');
  return new Date(now - days * 86400000).toISOString();
}
const contacts = ['contact_email_click', 'contact_linkedin_click', 'contact_github_click'];
export type OutcomeEvent = InsightEvent & { ref_code: string | null; visit_id: string | null };
export type OutcomeView = { ref_code: string | null; visit_id: string | null; created_at: string; visitor_hash: string | null };

export function linkOutcomes(views: OutcomeView[], events: OutcomeEvent[]) {
  const byVisit = new Map(views.filter(v => v.ref_code && v.visit_id).map(v => [v.visit_id, v]));
  const result = new Map<string, { resumeVisits: number; contactVisits: number }>();
  const resumes = new Map<string, Set<string>>();
  const contact = new Map<string, Set<string>>();
  for (const e of events) {
    if (!e.ref_code || !e.visit_id) continue;
    const view = byVisit.get(e.visit_id);
    if (!view || view.ref_code !== e.ref_code || view.visitor_hash !== e.visitor_hash || e.created_at < view.created_at) continue;
    const target = ['resume_view', 'resume_download'].includes(e.name) ? resumes : contacts.includes(e.name) ? contact : null;
    if (!target) continue;
    const visits = target.get(e.ref_code) ?? new Set<string>();
    visits.add(e.visit_id); target.set(e.ref_code, visits);
  }
  for (const code of new Set([...resumes.keys(), ...contact.keys()])) {
    result.set(code, { resumeVisits: resumes.get(code)?.size ?? 0, contactVisits: contact.get(code)?.size ?? 0 });
  }
  return result;
}

export function weeklyComparison(views: { created_at: string }[], events: InsightEvent[], now = Date.now()) {
  const week = 7 * 86400000;
  const count = (start: number, end: number) => {
    const inRange = (at: string) => Date.parse(at) >= start && Date.parse(at) < end;
    const rows = events.filter(e => inRange(e.created_at));
    return { views: views.filter(v => inRange(v.created_at)).length,
      resumeVisitors: new Set(rows.filter(e => ['resume_view', 'resume_download'].includes(e.name)).map(e => e.visitor_hash).filter(Boolean)).size,
      contactClicks: rows.filter(e => contacts.includes(e.name)).length };
  };
  const current = count(now - week, now), previous = count(now - 2 * week, now - week);
  return { current, previous };
}