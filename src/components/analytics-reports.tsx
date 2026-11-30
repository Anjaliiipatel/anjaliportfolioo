import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Activity, ArrowUpRight, CheckCircle2, Clock, Download, Eye, FolderGit2, Gauge, Mail, RefreshCw, ShieldAlert, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { checkPortfolioLinks, type AnalyticsSummary, type LinkHealth } from '@/lib/analytics.functions';

function Metric({ label, value, icon: Icon, detail }: { label: string; value: string | number; icon: typeof Eye; detail?: string }) {
  return <div className="rounded-lg border border-border bg-card p-4 min-w-0">
    <div className="flex items-start justify-between gap-2"><span className="text-xs text-muted-foreground">{label}</span><Icon className="size-4 text-primary shrink-0" /></div>
    <div className="mt-3 text-2xl font-semibold tabular-nums break-words">{value}</div>
    {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
  </div>;
}
function Heading({ title, detail }: { title: string; detail: string }) {
  return <div><h2 className="text-xl font-semibold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{detail}</p></div>;
}
function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-10 text-center text-sm text-muted-foreground border-y border-border">{children}</p>;
}
const seconds = (n: number | null) => n === null ? '—' : `${Math.floor(n / 60)}m ${n % 60}s`;

export function InterestReport({ data }: { data: AnalyticsSummary }) {
  const count = (name: string) => data.events.find(e => e.name === name)?.count ?? 0;
  const interest = data.insights.interest;
  return <div className="space-y-6">
    <Heading title="Visitor interest" detail="Résumé and contact activity across the selected period." />
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      <Metric label="Résumé visitors · last 7 days" value={interest.weeklyResumeVisitors} icon={Target} detail="Distinct browsers viewing or downloading" />
      <Metric label="Résumé view clicks" value={count('resume_view')} icon={Eye} />
      <Metric label="Résumé download clicks" value={count('resume_download')} icon={Download} />
      <Metric label="Contact clicks" value={['contact_email_click', 'contact_linkedin_click', 'contact_github_click'].reduce((s, n) => s + count(n), 0)} icon={Mail} />
    </div>
    <div className="grid xl:grid-cols-[2fr_1fr] gap-8">
      <section className="min-w-0">
        <h3 className="text-sm font-semibold mb-4">Interest funnel</h3>
        <ol className="divide-y divide-border">
          {interest.steps.map((step, i) => <li key={step.label} className="py-4">
            <div className="flex gap-3 items-start justify-between text-sm"><span className="flex gap-3"><span className="text-primary font-mono">0{i + 1}</span>{step.label}</span><span className="tabular-nums shrink-0">{step.visitors} <span className="text-muted-foreground ml-2">{step.rate}%</span></span></div>
            <progress aria-label={step.label} value={step.rate} max={100} className="analytics-progress mt-3 w-full h-2" />
          </li>)}
        </ol>
        <p className="text-xs text-muted-foreground mt-3">Each action is independent, not a required sequence. Percentages use distinct portfolio browsers; clicks do not confirm hiring interest or a completed download.</p>
      </section>
      <section>
        <h3 className="text-sm font-semibold mb-4">Contact destinations</h3>
        <ul className="divide-y divide-border">{[['Email', 'contact_email_click'], ['LinkedIn', 'contact_linkedin_click'], ['GitHub', 'contact_github_click']].map(([label, name]) => <li key={name} className="py-4 flex justify-between text-sm"><span>{label}</span><span className="tabular-nums text-primary">{count(name ?? '')}</span></li>)}</ul>
      </section>
    </div>
  </div>;
}

export function ProjectReport({ data }: { data: AnalyticsSummary }) {
  const projects = data.insights.projects;
  const total = projects.reduce((s, p) => s + p.clicks, 0);
  return <div className="space-y-6">
    <Heading title="Project interest" detail="Source-code and evaluation-note clicks, ranked by activity." />
    <div className="grid grid-cols-2 gap-4"><Metric label="Source-link clicks" value={total} icon={FolderGit2} /><Metric label="Projects opened" value={projects.length} icon={ArrowUpRight} /></div>
    {projects.length === 0 ? <Empty>No project-source clicks recorded in this period.</Empty> : <ol className="divide-y divide-border">
      {projects.map((p, i) => <li key={p.project} className="py-5">
        <div className="flex gap-3 justify-between text-sm"><span className="min-w-0 break-words"><span className="font-mono text-primary mr-3">{String(i + 1).padStart(2, '0')}</span>{p.project}</span><span className="tabular-nums shrink-0">{p.clicks} clicks</span></div>
        <progress aria-label={p.project} max={total || 1} value={p.clicks} className="analytics-progress mt-3 w-full h-2" />
      </li>)}
    </ol>}
    <p className="text-xs text-muted-foreground">Projects without a source link cannot appear here. GitHub profile clicks are excluded; older activity-strip clicks may use repository names.</p>
  </div>;
}

export function EngagementReport({ data }: { data: AnalyticsSummary }) {
  const e = data.insights.engagement;
  return <div className="space-y-6">
    <Heading title="Engagement" detail="Foreground attention and scroll reach after visitors enter the portfolio." />
    <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
      <Metric label="Average active time" value={seconds(e.avgActiveSeconds)} icon={Clock} />
      <Metric label="Average scroll reach" value={e.avgScrollDepth === null ? '—' : `${e.avgScrollDepth}%`} icon={Eye} />
      <Metric label="Measured visits" value={e.visits} icon={Activity} />
    </div>
    {e.visits === 0 ? <Empty>Engagement will appear as new guests browse the portfolio.</Empty> : <div className="grid lg:grid-cols-2 gap-8">
      <section><h3 className="text-sm font-semibold mb-4">Scroll reach</h3><ul className="divide-y divide-border">{e.depth.map(d => <li key={d.depth} className="py-4"><div className="flex justify-between text-sm"><span>Reached {d.depth}%</span><span>{d.visits} visits</span></div><progress aria-label={`Reached ${d.depth}%`} value={d.visits} max={e.visits} className="analytics-progress w-full mt-3 h-2" /></li>)}</ul></section>
      <section><h3 className="text-sm font-semibold mb-4">Section attention</h3><ul className="divide-y divide-border">{e.sections.map(s => <li key={s.section} className="py-4 flex justify-between text-sm"><span className="capitalize">{s.section === 'top' ? 'Introduction' : s.section}</span><span className="tabular-nums text-primary">{seconds(s.seconds)}</span></li>)}</ul></section>
    </div>}
    <p className="text-xs text-muted-foreground">Only visible, focused time counts. Samples arrive every 15 seconds; the last sample may be lost when a browser closes. Section time belongs to the most visible section.</p>
  </div>;
}

export function HealthReport({ data, password }: { data: AnalyticsSummary; password: string }) {
  const check = useServerFn(checkPortfolioLinks);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<{ checkedAt: string; links: LinkHealth[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function runCheck() {
    setChecking(true); setError(null);
    try { setResult(await check({ data: { password } })); }
    catch { setError('Link checks could not finish. Please try again.'); }
    finally { setChecking(false); }
  }
  const health = data.insights.health;
  return <div className="space-y-6">
    <Heading title="Site health" detail="Real visitor performance and browser issues, plus on-demand checks of published portfolio assets and project links." />
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      <Metric label="Browser issues" value={health.errorCount} icon={ShieldAlert} />
      {health.performance.map(v => <Metric key={v.metric} label={`${v.metric} · 75th percentile`} value={v.p75 === null ? '—' : v.metric === 'CLS' ? v.p75.toFixed(3) : v.metric === 'LCP' ? `${(v.p75 / 1000).toFixed(2)}s` : `${Math.round(v.p75)}ms`} icon={Gauge} detail={`${v.samples} measurements${v.goodRate === null ? '' : ` · ${v.goodRate}% good`}`} />)}
    </div>
    <p className="text-xs text-muted-foreground">LCP: content load speed · CLS: layout movement · INP: interaction response. No samples means unmeasured, not healthy; short visits may not report every metric.</p>
    <section>
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4"><h3 className="text-sm font-semibold">Published link checks</h3><Button variant="outline" size="sm" onClick={runCheck} disabled={checking}><RefreshCw className={checking ? 'animate-spin' : ''} />{checking ? 'Checking…' : 'Check links'}</Button></div>
      {error && <p role="alert" className="text-sm text-destructive mb-3">{error}</p>}
      {!result ? <Empty>No link check has been run in this dashboard session.</Empty> : <><ul className="divide-y divide-border">{result.links.map(l => <li key={l.label} className="flex items-center justify-between gap-3 py-3 text-sm"><span className="min-w-0 break-words">{l.label}</span><span className={`inline-flex items-center gap-2 shrink-0 ${l.status === 'broken' ? 'text-destructive' : l.status === 'healthy' ? 'text-accent' : 'text-muted-foreground'}`}>{l.status === 'healthy' ? <CheckCircle2 className="size-4" /> : <ShieldAlert className="size-4" />}<span className="capitalize">{l.status}</span>{l.code !== null && <span className="text-xs">{l.code}</span>}</span></li>)}</ul><p className="text-xs text-muted-foreground mt-3">Checked {new Date(result.checkedAt).toLocaleString()}. Blocked, timed-out, and throttled checks are unknown.</p></>}
    </section>
    <section>
      <h3 className="text-sm font-semibold mb-4">Visitor issues</h3>
      {health.errors.length === 0 ? <Empty>No browser issues recorded in the selected period.</Empty> : <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs text-muted-foreground border-b border-border"><tr><th className="py-3 pr-4">Category</th><th className="py-3 pr-4">Page / resource</th><th className="py-3 pr-4">Count</th><th className="py-3">Last seen</th></tr></thead><tbody>{health.errors.map(e => <tr key={`${e.category}:${e.path}`} className="border-b border-border"><td className="py-3 pr-4">{e.category}</td><td className="py-3 pr-4 break-all max-w-xs">{e.path}</td><td className="py-3 pr-4 tabular-nums">{e.count}</td><td className="py-3 whitespace-nowrap">{new Date(e.lastSeen).toLocaleString()}</td></tr>)}</tbody></table></div>}
      <p className="text-xs text-muted-foreground mt-3">Error text, names, and visitor identities are not collected by this report.</p>
    </section>
  </div>;
}