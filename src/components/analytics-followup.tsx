import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Save, Trash2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { getAnalyticsPrivacy, setAnalyticsPrivacy, deleteOlderAnalytics, type AnalyticsSummary } from '@/lib/analytics.functions';
import { RETENTION_OPTIONS } from '@/lib/analytics-followup';

export function WeeklyReport({ data }: { data: AnalyticsSummary }) {
  const { current, previous } = data.weekly;
  const rows = [
    { label: 'Portfolio views', current: current.views, previous: previous.views },
    { label: 'Résumé visitors', current: current.resumeVisitors, previous: previous.resumeVisitors },
    { label: 'Contact clicks', current: current.contactClicks, previous: previous.contactClicks },
  ];
  return <section className="space-y-4">
    <div><h3 className="text-lg font-semibold">Week over week</h3><p className="text-xs text-muted-foreground">Last 7 days versus the preceding 7 days · independent of the date filter</p></div>
    <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="border-b border-border text-xs text-muted-foreground"><tr><th className="py-3 pr-4">Metric</th><th className="pr-4">Last 7 days</th><th className="pr-4">Previous 7 days</th><th>Change</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.label} className="border-b border-border"><td className="py-4 pr-4">{row.label}</td><td className="pr-4 tabular-nums">{row.current}</td><td className="pr-4 tabular-nums">{row.previous}</td><td className="tabular-nums text-primary">{row.previous === 0 ? row.current === 0 ? '—' : 'New activity' : `${row.current >= row.previous ? '+' : ''}${Math.round((row.current - row.previous) / row.previous * 100)}%`}</td></tr>)}</tbody>
    </table></div>
  </section>;
}

export function BrowserReport({ data }: { data: AnalyticsSummary }) {
  return <section className="space-y-3">
    <h3 className="text-lg font-semibold">First-time & returning browsers</h3>
    <div className="grid grid-cols-2 gap-4">
      {[['First-time browsers', data.browsers.firstTime], ['Returning browsers', data.browsers.returning]].map(([label, count]) => <div key={String(label)} className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold tabular-nums">{count}</p></div>)}
    </div>
    <p className="text-xs text-muted-foreground">Returning means more than one visit in retained history, including a return within this period. These are browsers, not verified people; cleared storage, another device, or deleted history can make a visitor appear new.</p>
  </section>;
}

export function AnalyticsPrivacy({ password, onChanged }: { password: string; onChanged: () => void }) {
  const read = useServerFn(getAnalyticsPrivacy);
  const save = useServerFn(setAnalyticsPrivacy);
  const cleanup = useServerFn(deleteOlderAnalytics);
  const [saved, setSaved] = useState<number | null>(null);
  const [days, setDays] = useState('forever');
  const [cleanupDays, setCleanupDays] = useState('90');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<'save' | 'cleanup' | null>(null);
  async function refresh() {
    setLoading(true); setError(null);
    try { const result = await read({ data: { password } }); setSaved(result.retention_days); setDays(result.retention_days === null ? 'forever' : String(result.retention_days)); }
    catch { setError('Could not load privacy settings.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, [password]); // eslint-disable-line react-hooks/exhaustive-deps
  async function apply() {
    const action = confirm;
    if (!action) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      if (action === 'save') {
        await save({ data: { password, days: days === 'forever' ? null : Number(days), confirmed: true } });
        await refresh(); setNotice('Retention preference saved.');
      } else {
        await cleanup({ data: { password, days: Number(cleanupDays), confirmed: true } });
        setNotice(`History older than ${cleanupDays} days removed.`);
      }
      onChanged();
    } catch { setError('The change could not finish. Please try again.'); }
    finally { setBusy(false); setConfirm(null); }
  }
  if (loading) return <p className="text-muted-foreground">Loading privacy settings…</p>;
  return <div className="space-y-8 max-w-2xl">
    <div><h2 className="text-xl font-semibold">Privacy & history</h2><p className="text-sm text-muted-foreground mt-2">Current retention: {saved === null ? 'Keep all history' : `${saved} days`}</p></div>
    {error && <div role="alert" className="text-destructive text-sm">{error}<Button variant="ghost" size="sm" onClick={refresh}><RefreshCw className="size-4" />Retry</Button></div>}
    {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
    <section className="space-y-4 border-t border-border pt-5"><h3 className="font-semibold">Retention preference</h3>
      <div className="flex flex-wrap gap-3"><label className="sr-only" htmlFor="retention">Keep visitor history</label><select id="retention" value={days} onChange={e => setDays(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm"><option value="forever">Keep all history</option>{RETENTION_OPTIONS.map(n => <option value={n} key={n}>{n} days</option>)}</select><Button disabled={busy || !!error || days === (saved === null ? 'forever' : String(saved))} onClick={() => setConfirm('save')}><Save className="size-4" />Save preference</Button></div>
      <p className="text-xs text-muted-foreground">A finite period removes older history when confirmed, then cleans it up when new portfolio activity arrives. Keeping all history stops future cleanup but cannot restore deleted records.</p>
    </section>
    <section className="space-y-4 border-t border-border pt-5"><h3 className="font-semibold">One-time cleanup</h3>
      <div className="flex flex-wrap gap-3"><label className="sr-only" htmlFor="cleanup-age">Delete history older than</label><select id="cleanup-age" value={cleanupDays} onChange={e => setCleanupDays(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm">{RETENTION_OPTIONS.map(n => <option value={n} key={n}>Older than {n} days</option>)}</select><Button variant="destructive" disabled={busy || !!error} onClick={() => setConfirm('cleanup')}><Trash2 className="size-4" />Delete older history</Button></div>
      <p className="text-xs text-muted-foreground">Removes portfolio views and action records only. Shared-link labels stay intact. Counts decrease after cleanup; separate Lovable platform analytics are not changed.</p>
    </section>
    <AlertDialog open={confirm !== null} onOpenChange={open => { if (!open && !busy) setConfirm(null); }}><AlertDialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg"><AlertDialogHeader><AlertDialogTitle>{confirm === 'cleanup' ? 'Delete older history?' : days === 'forever' ? 'Keep all history?' : 'Enable limited retention?'}</AlertDialogTitle><AlertDialogDescription>{confirm === 'save' && days === 'forever' ? 'Future automatic cleanup will stop. Previously deleted history cannot be restored.' : `Portfolio views and actions older than ${confirm === 'cleanup' ? cleanupDays : days} days will be permanently deleted.${confirm === 'save' ? ' Future activity will also clean up records outside this period.' : ' Your retention preference will not change.'} This cannot be undone.`}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel><AlertDialogAction disabled={busy} onClick={e => { e.preventDefault(); void apply(); }}>{busy ? 'Applying…' : 'Confirm'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}