import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { linkOutcomes, weeklyComparison, validRetention, retentionCutoff, type OutcomeEvent, type OutcomeView } from './analytics-followup';
const now = Date.parse('2026-12-01T19:24:00Z');
const at = (days: number) => new Date(now - days * 86400000).toISOString();
const view: OutcomeView = { ref_code: 'abc12345', visit_id: 'visit1', visitor_hash: 'a', created_at: at(1) };
const event = (name: string, fields: Partial<OutcomeEvent> = {}): OutcomeEvent => ({ name, metadata: {}, visitor_hash: 'a', ref_code: 'abc12345', visit_id: 'visit1', created_at: new Date(now - 1000).toISOString(), ...fields });
describe('dashboard follow-up rules', () => {
  it('compares exactly the last seven days with the preceding seven days and deduplicates résumé browsers', () => {
    assert.deepEqual(weeklyComparison([{ created_at: at(1) }, { created_at: at(7) }, { created_at: at(8) }, { created_at: at(15) }], [event('resume_view'), event('resume_download'), event('contact_email_click'), event('resume_view', { visitor_hash: 'b', created_at: at(8) })], now), { current: { views: 2, resumeVisitors: 1, contactClicks: 1 }, previous: { views: 1, resumeVisitors: 1, contactClicks: 0 } });
  });
  it('counts résumé and contact outcomes once per matching tracked visit', () => {
    assert.deepEqual(linkOutcomes([view], [event('resume_view'), event('resume_download'), event('resume_download'), event('contact_email_click'), event('contact_linkedin_click')]).get('abc12345'), { resumeVisits: 1, contactVisits: 1 });
  });
  it('does not attribute old records, another visit, another link, another browser, or clicks before arrival', () => {
    assert.equal(linkOutcomes([view], [event('resume_view', { ref_code: null, visit_id: null }), event('resume_view', { visit_id: 'other' }), event('resume_view', { ref_code: 'other123' }), event('resume_view', { visitor_hash: 'b' }), event('resume_view', { created_at: at(2) })]).size, 0);
  });
  it('allows keeping all history or 30, 90, 180, and 365 days only', () => {
    assert.equal(validRetention(null), true);
    for (const days of [30, 90, 180, 365]) assert.equal(validRetention(days), true);
    for (const days of [0, -1, 7, 31, 366, '90', undefined]) assert.equal(validRetention(days), false);
  });
  it('calculates cleanup age without deleting recent history', () => {
    assert.equal(retentionCutoff(30, now), at(30));
    assert.throws(() => retentionCutoff(7, now));
  });
});