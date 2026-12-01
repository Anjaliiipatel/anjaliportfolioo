import { supabase } from "@/integrations/supabase/client";
import { onCLS, onINP, onLCP, type Metric } from 'web-vitals';

export const OWNER_FLAG_KEY = "lovable_exclude_me";
export const VISITOR_ID_KEY = "lovable_visitor_id";

export function isOwner(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(OWNER_FLAG_KEY) === "1";
  } catch {
    return false;
  }
}

export function setOwner(value: boolean) {
  if (typeof window === "undefined") return;
  try {
    if (value) window.localStorage.setItem(OWNER_FLAG_KEY, "1");
    else window.localStorage.removeItem(OWNER_FLAG_KEY);
  } catch {
    /* ignore */
  }
}

export function canTrackPortfolio(): boolean {
  return typeof window !== 'undefined' && window.location.pathname === '/' && !isOwner() && !isBot();
}

function getVisitorHash(): string {
  if (typeof window === "undefined") return "";
  try {
    let v = window.localStorage.getItem(VISITOR_ID_KEY);
    if (!v) {
      v = crypto.randomUUID();
      window.localStorage.setItem(VISITOR_ID_KEY, v);
    }
    return v;
  } catch {
    return "";
  }
}

function detectDevice(): string {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent;
  if (/Mobi|Android|iPhone/i.test(ua)) return "mobile";
  if (/iPad|Tablet/i.test(ua)) return "tablet";
  return "desktop";
}

function detectBrowser(): string {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent;
  if (/Edg\//.test(ua)) return "Edge";
  if (/OPR\/|Opera/.test(ua)) return "Opera";
  if (/Chrome\//.test(ua) && !/Edg\/|OPR\//.test(ua)) return "Chrome";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) return "Safari";
  return "Other";
}

function detectOS(): string {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent;
  if (/Windows NT/.test(ua)) return "Windows";
  if (/Mac OS X|Macintosh/.test(ua) && !/Mobile/.test(ua)) return "macOS";
  if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/Linux/.test(ua)) return "Linux";
  return "Other";
}

function isBot(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent.toLowerCase();
  if (!ua) return true;
  const botPatterns = [
    "bot",
    "crawler",
    "spider",
    "scrape",
    "headless",
    "selenium",
    "puppeteer",
    "playwright",
    "cypress",
    "phantomjs",
    "slimerjs",
    "facebookexternalhit",
    "twitterbot",
    "linkedinbot",
    "googlebot",
    "bingbot",
    "yandex",
    "baidu",
    "duckduckbot",
    "slurp",
    " MJ12bot",
  ];
  return botPatterns.some((p) => ua.includes(p));
}

function getUtmParams(): { source: string | null; medium: string | null; campaign: string | null } {
  if (typeof window === "undefined" || !window.location.search) {
    return { source: null, medium: null, campaign: null };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    source: params.get("utm_source") || null,
    medium: params.get("utm_medium") || null,
    campaign: params.get("utm_campaign") || null,
  };
}

type GeoInfo = { country: string | null; region: string | null; city: string | null; org: string | null };

async function fetchGeo(): Promise<GeoInfo> {
  try {
    const res = await fetch("https://ipapi.co/json/", { cache: "force-cache" });
    if (!res.ok) return { country: null, region: null, city: null, org: null };
    const j = (await res.json()) as { country_name?: string; region?: string; city?: string; org?: string; asn?: string };
    const org = (j.org ?? "").trim();
    return {
      country: (j.country_name ?? "").slice(0, 128) || null,
      region: (j.region ?? "").slice(0, 128) || null,
      city: (j.city ?? "").slice(0, 128) || null,
      org: org ? org.slice(0, 256) : null,
    };
  } catch {
    return { country: null, region: null, city: null, org: null };
  }
}


function buildCommonPayload(path: string) {
  const language =
    typeof navigator !== "undefined" ? (navigator.language || "").slice(0, 32) || null : null;
  const screen_size =
    typeof window !== "undefined" && window.screen
      ? `${window.screen.width}x${window.screen.height}`
      : null;
  let timezone: string | null = null;
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || null;
    if (timezone) timezone = timezone.slice(0, 64);
  } catch {
    /* ignore */
  }
  const utm = getUtmParams();

  return {
    path,
    referrer: document.referrer || null,
    device: detectDevice(),
    browser: detectBrowser(),
    os: detectOS(),
    language,
    screen_size,
    timezone,
    utm_source: utm.source,
    utm_medium: utm.medium,
    utm_campaign: utm.campaign,
    visitor_hash: getVisitorHash(),
  };
}

const REF_KEY = "portfolio_ref_code";

// Personal tracked links: ?r=<code> labels the visit; remembered for the tab session.
function getRefCode(): string | null {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("r");
    if (fromUrl && /^[a-z0-9]{6,16}$/.test(fromUrl)) {
      window.sessionStorage.setItem(REF_KEY, fromUrl);
      return fromUrl;
    }
    return window.sessionStorage.getItem(REF_KEY);
  } catch {
    return null;
  }
}

let lastTracked = "";
let portfolioVisitId: string | null = null;
function getPortfolioVisitId() {
  portfolioVisitId ??= crypto.randomUUID();
  return portfolioVisitId;
}

export async function trackPageView(path: string) {
  if (!canTrackPortfolio() || path !== '/') return;

  // Dedupe same path within 1s (route effect can fire twice in strict mode)
  const key = `${path}|${Date.now() >> 10}`;
  if (key === lastTracked) return;
  lastTracked = key;

  const refCode = getRefCode();
  const visitId = getPortfolioVisitId();

  const geo = await fetchGeo();
  if (!canTrackPortfolio()) return;
  const common = buildCommonPayload(path);

  await supabase.from("page_views").insert({
    ...common,
    ref_code: refCode,
    visit_id: visitId,
    country: geo.country,
    region: geo.region,
    city: geo.city,
    org: geo.org,
  });
}

export type TrackableEvent =
  | "resume_view"
  | "resume_download"
  | "contact_email_click"
  | "contact_linkedin_click"
  | "contact_github_click"
  | "project_repo_click";

export async function trackEvent(
  name: TrackableEvent,
  metadata?: Record<string, string | number | boolean | null | undefined>,
) {
  if (!canTrackPortfolio()) return;

  const refCode = getRefCode();
  const visitId = getPortfolioVisitId();
  const geo = await fetchGeo();
  if (!canTrackPortfolio()) return;
  const common = buildCommonPayload(window.location.pathname);

  const cleanMeta: Record<string, string | number | boolean | null> = {};
  if (metadata) {
    for (const [k, v] of Object.entries(metadata)) {
      cleanMeta[k] = v === undefined ? null : v;
    }
  }

  await supabase.from("analytics_events").insert({
    name,
    ...common,
    ref_code: refCode,
    visit_id: visitId,
    country: geo.country,
    region: geo.region,
    city: geo.city,
    org: geo.org,
    metadata: cleanMeta,
  });
}

// This extends the existing private dashboard store; the injected collector
// already owns automatic engagement/vitals and must not receive project.* twins.
export function startPortfolioTelemetry(): () => void {
  if (!canTrackPortfolio()) return () => {};
  const visitId = crypto.randomUUID();
  const sections = ['top', 'about', 'projects', 'research', 'experience', 'leadership', 'skills', 'contact'];
  let stopped = false;
  let activeMs = 0;
  let maxDepth = 0;
  let previous = performance.now();
  let sectionMs: Record<string, number> = {};
  let errorsSent = 0;
  const write = (name: string, metadata: Record<string, string | number>) => {
    if (stopped || !canTrackPortfolio()) return;
    void supabase.from('analytics_events').insert({
      name, path: '/', visitor_hash: getVisitorHash(), device: detectDevice(), browser: detectBrowser(),
      metadata: { ...metadata, visit_id: visitId },
    }).then(() => {}, () => {});
  };
  const tick = () => {
    const now = performance.now();
    const elapsed = Math.min(Math.max(now - previous, 0), 2000);
    previous = now;
    if (document.visibilityState !== 'visible' || !document.hasFocus() || !canTrackPortfolio()) return;
    activeMs += elapsed;
    const height = document.documentElement.scrollHeight;
    maxDepth = Math.max(maxDepth, Math.min(100, Math.round((window.scrollY + window.innerHeight) / Math.max(height, 1) * 100)));
    let best = '';
    let overlap = 0;
    for (const id of sections) {
      const rect = document.getElementById(id)?.getBoundingClientRect();
      if (!rect) continue;
      const visible = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
      if (visible > overlap) { overlap = visible; best = id; }
    }
    if (best) sectionMs[best] = (sectionMs[best] ?? 0) + elapsed;
  };
  const flush = () => {
    tick();
    if (activeMs <= 0) return;
    write('engagement_sample', { active_ms: Math.round(activeMs), scroll_depth: maxDepth,
      ...Object.fromEntries(Object.entries(sectionMs).map(([k, v]) => [`section_${k}`, Math.round(v)])),
    });
    activeMs = 0;
    sectionMs = {};
  };
  const visibility = () => {
    if (document.visibilityState === 'hidden') flush();
    previous = performance.now();
  };
  const resourcePath = (url: string) => {
    try { const u = new URL(url, location.origin); return u.origin === location.origin ? u.pathname.slice(0, 200) : 'external-resource'; }
    catch { return '/'; }
  };
  const error = (event: Event) => {
    if (errorsSent >= 20) return;
    errorsSent++;
    const target = event.target;
    const resource = target instanceof HTMLImageElement || target instanceof HTMLScriptElement || target instanceof HTMLLinkElement;
    const url = target instanceof HTMLLinkElement ? target.href : target instanceof HTMLImageElement || target instanceof HTMLScriptElement ? target.src : '/';
    write('site_error', { category: resource ? 'resource' : 'runtime', resource_path: resourcePath(url) });
  };
  const rejection = () => {
    if (errorsSent++ < 20) write('site_error', { category: 'unhandled-rejection', resource_path: '/' });
  };
  const vital = (metric: Metric) => write('web_vital', { metric: metric.name, metric_id: metric.id, value: metric.value, rating: metric.rating });
  onLCP(vital, { reportAllChanges: true });
  onCLS(vital, { reportAllChanges: true });
  onINP(vital, { reportAllChanges: true });
  const timer = setInterval(tick, 1000);
  const sender = setInterval(flush, 15000);
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', flush);
  window.addEventListener('error', error, true);
  window.addEventListener('unhandledrejection', rejection);
  return () => {
    flush();
    stopped = true;
    clearInterval(timer); clearInterval(sender);
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pagehide', flush);
    window.removeEventListener('error', error, true);
    window.removeEventListener('unhandledrejection', rejection);
  };
}

