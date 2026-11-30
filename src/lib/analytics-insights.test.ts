import { describe, it as test } from 'node:test';
import assert from 'node:assert/strict';
import { buildInsights, type InsightEvent } from './analytics-insights';

const now = Date.parse('2026-11-30T16:15:00Z');
const event = (name: string, visitor = 'a', metadata: InsightEvent['metadata'] = {}, age = 0): InsightEvent => ({ name, visitor_hash: visitor, metadata, created_at: new Date(now - age).toISOString() });
describe('private analytics reports', () => {
  test('interest counts a browser once and permits downloading without viewing first', () => {
    const i = buildInsights([{ path: '/', visitor_hash: 'a' }, { path: '/', visitor_hash: 'a' }, { path: '/', visitor_hash: 'b' }], [event('resume_download'), event('resume_download'), event('contact_email_click', 'b'), event('resume_view', 'outsider')], now);
    assert.deepEqual(i.interest.steps.map(s => s.visitors), [2, 1, 1, 1]);
    assert.deepEqual(i.interest.steps.map(s => s.rate), [100, 50, 50, 50]);
  });
  test('weekly résumé visitors deduplicate view and download and exclude activity older than seven days', () => {
    const i = buildInsights([], [event('resume_view'), event('resume_download'), event('resume_view', 'b', {}, 8 * 86400000)], now);
    assert.equal(i.interest.weeklyResumeVisitors, 1);
  });
  test('project rankings exclude profile clicks and rank source clicks', () => {
    const i = buildInsights([], [event('project_repo_click', 'a', { project: 'CloudSentinel Pro' }), event('project_repo_click', 'a', { project: 'CloudSentinel Pro' }), event('project_repo_click', 'a', { project: 'MCP Chat' }), event('project_repo_click', 'a', { project: 'profile' })], now);
    assert.deepEqual(i.projects, [{ project: 'CloudSentinel Pro', clicks: 2 }, { project: 'MCP Chat', clicks: 1 }]);
  });
  test('engagement sums time deltas and uses maximum scroll per measured visit', () => {
    const i = buildInsights([], [event('engagement_sample', 'a', { visit_id: 'v1', active_ms: 15000, scroll_depth: 50, section_projects: 15000 }), event('engagement_sample', 'a', { visit_id: 'v1', active_ms: 5000, scroll_depth: 75, section_projects: 5000 }), event('engagement_sample', 'b', { visit_id: 'v2', active_ms: 10000, scroll_depth: 25 })], now);
    assert.equal(i.engagement.avgActiveSeconds, 15);
    assert.equal(i.engagement.avgScrollDepth, 50);
    assert.deepEqual(i.engagement.depth.map(d => d.visits), [2, 1, 1, 0]);
    assert.deepEqual(i.engagement.sections, [{ section: 'projects', seconds: 20 }]);
  });
  test('performance collapses growing measurements before calculating percentile and good rate', () => {
    const i = buildInsights([], [event('web_vital', 'a', { metric: 'LCP', metric_id: 'm1', value: 1000, rating: 'good' }), event('web_vital', 'a', { metric: 'LCP', metric_id: 'm1', value: 3000, rating: 'needs-improvement' }), event('web_vital', 'b', { metric: 'LCP', metric_id: 'm2', value: 2000, rating: 'good' })], now);
    assert.deepEqual(i.health.performance[0], { metric: 'LCP', p75: 3000, samples: 2, goodRate: 50 });
    assert.equal(i.health.performance[1]?.p75, null);
  });
  test('issues group categories and resources without using raw error text', () => {
    const i = buildInsights([], [event('site_error', 'a', { category: 'resource', resource_path: '/photo.png', message: 'private' }), event('site_error', 'a', { category: 'resource', resource_path: '/photo.png' })], now);
    assert.equal(i.health.errorCount, 2);
    assert.deepEqual(i.health.errors, [{ category: 'resource', path: '/photo.png', count: 2, lastSeen: new Date(now).toISOString() }]);
  });
});