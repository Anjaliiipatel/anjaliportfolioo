import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Check, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  listTrackedLinks,
  createTrackedLink,
  deleteTrackedLink,
  type TrackedLink,
} from "@/lib/analytics.functions";

const SITE = "https://anjalipatel.app";

export function TrackedLinks({ password }: { password: string }) {
  const list = useServerFn(listTrackedLinks);
  const create = useServerFn(createTrackedLink);
  const remove = useServerFn(deleteTrackedLink);
  const [links, setLinks] = useState<TrackedLink[] | null>(null);
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const refresh = async () => {
    try {
      setLinks(await list({ data: { password } }));
    } catch {
      setErr("Couldn't load your links.");
    }
  };
  useEffect(() => {
    void refresh();
    const timer = setInterval(() => { void refresh(); }, 10000);
    return () => clearInterval(timer);
  }, [password]); // eslint-disable-line react-hooks/exhaustive-deps

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      await create({ data: { password, label } });
      setLabel("");
      await refresh();
    } catch {
      setErr("Couldn't create the link. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const del = async (id: string) => {
    if (!confirm("Delete this link? Past visits keep their count but lose the label.")) return;
    await remove({ data: { password, id } });
    await refresh();
  };

  const copy = async (code: string) => {
    await navigator.clipboard.writeText(`${SITE}/?r=${code}`);
    setCopied(code);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">Outcomes count visits with résumé or contact clicks, not confirmed downloads or identities. Older visits without matching action references remain unattributed; forwarded links keep the same label. Counts cover retained history, independent of the date filter.</p>
      {links?.some(l => l.truncated) && <p role="status" className="text-sm text-muted-foreground">Link outcomes are limited to the latest 50,000 records.</p>}
      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
        <div>
          <h2 className="text-sm font-semibold">Create a tracked link</h2>
          <p className="text-xs text-muted-foreground">
            Give each person or company their own link. Visits through it show up in the Live feed with your label.
          </p>
        </div>
        <form onSubmit={add} className="flex flex-col sm:flex-row gap-2">
          <label htmlFor="link-label" className="sr-only">Label</label>
          <input
            id="link-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={80}
            placeholder='e.g. "Google recruiter"'
            className="flex-1 min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <Button type="submit" disabled={busy || !label.trim()}>
            <Plus className="h-4 w-4" /> Create link
          </Button>
        </form>
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
      </div>

      <div className="rounded-lg border border-border bg-card overflow-x-auto">
        {links === null ? (
          <div className="p-4 text-sm text-muted-foreground">Loading…</div>
        ) : links.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">No tracked links yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/40">
              <tr className="text-left text-xs uppercase text-muted-foreground">
                <th className="py-2 px-3 font-medium">Label</th>
                <th className="py-2 px-3 font-medium">Link</th>
                <th className="py-2 px-3 font-medium">Visits</th>
                <th className="py-2 px-3 font-medium">Résumé visits</th>
                <th className="py-2 px-3 font-medium">Contact visits</th>
                <th className="py-2 px-3 font-medium">Attributed visits</th>
                <th className="py-2 px-3 font-medium">Last visit</th>
                <th className="py-2 px-3" />
              </tr>
            </thead>
            <tbody>
              {links.map((l) => (
                <tr key={l.id} className="border-t border-border">
                  <td className="py-2 px-3 font-medium">{l.label}</td>
                  <td className="py-2 px-3 font-mono text-xs whitespace-nowrap">{`${SITE}/?r=${l.code}`}</td>
                  <td className="py-2 px-3">{l.visits}</td>
                  <td className="py-2 px-3 tabular-nums">{l.resumeVisits}</td>
                  <td className="py-2 px-3 tabular-nums">{l.contactVisits}</td>
                  <td className="py-2 px-3 tabular-nums">{l.attributedVisits}</td>
                  <td className="py-2 px-3 text-muted-foreground whitespace-nowrap">
                    {l.lastVisit ? new Date(l.lastVisit).toLocaleString() : "—"}
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap text-right">
                    <Button variant="ghost" size="sm" onClick={() => copy(l.code)} aria-label={`Copy link for ${l.label}`}>
                      {copied === l.code ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => del(l.id)} aria-label={`Delete link for ${l.label}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
