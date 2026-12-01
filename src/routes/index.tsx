import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, Terminal, Github, Linkedin, Mail, MapPin, ExternalLink, Cloud, Lock, ArrowUpRight, FileText, LogIn, User, Cpu, Server, Bot, FolderGit2, Star, Users } from "lucide-react";
import headshot from "@/assets/headshot.png.asset.json";
import resumePdf from "@/assets/resume.pdf.asset.json";
import isc2Badge from "@/assets/isc2-badge.jpg.asset.json";
import awsBadge from "@/assets/aws-badge.jpg.asset.json";
import anthropicBadge from "@/assets/anthropic-badge.jpg.asset.json";
import { useReveal } from "@/hooks/use-reveal";
import { trackEvent, trackPageView, setOwner, canTrackPortfolio, startPortfolioTelemetry } from "@/lib/analytics-tracker";

function VisitorGate({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-2">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground">Welcome</h1>
          <p className="text-sm text-muted-foreground">
            Anjali Patel — Cybersecurity Portfolio
          </p>
        </div>

        <Link
          to="/analytics"
          className="flex items-center justify-center gap-2 w-full rounded-md bg-primary text-primary-foreground px-4 py-3 text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <LogIn className="w-4 h-4" />
          Owner sign in
        </Link>

        <div className="rounded-md border border-border bg-muted/30 p-4 space-y-3">
          <p className="text-sm text-muted-foreground text-center">
            Just visiting? Continue as a guest to view the portfolio.
          </p>
          <button
            type="button"
            onClick={onContinue}
            className="flex items-center justify-center gap-2 w-full rounded-md border border-input bg-background px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors"
          >
            <User className="w-4 h-4" />
            Continue as guest
          </button>
        </div>
      </div>
    </div>
  );
}


export const Route = createFileRoute("/")({
  head: () => ({
      meta: [
      { title: "Anjali Patel — Cybersecurity & Security Engineering" },
      { name: "description", content: "Computer & Information Technology and Digital Criminology student at Purdue specializing in cloud security, threat detection, and ICS security." },
      { property: "og:title", content: "Anjali Patel — Cybersecurity Portfolio" },
      { property: "og:description", content: "Cybersecurity & security engineering portfolio: cloud threat hunting, ICS security, EDR, and enterprise infrastructure." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Portfolio,
});


type Project = {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  highlights: string[];
  tech: string[];
  repo?: string;
};

type ProjectSection = {
  category: string;
  icon: React.ComponentType<{ className?: string }>;
  projects: Project[];
};

const projectSections: ProjectSection[] = [
  {
    category: "Cloud Security",
    icon: Cloud,
    projects: [
      {
        title: "CloudSentinel Pro",
        icon: Cloud,
        description:
          "Serverless cloud security engine that detects and remediates risky AWS configurations in real time.",
        highlights: [
          "Real-time remediation for unencrypted storage and public-access risks",
          "Event-driven detection and response through EventBridge and Lambda",
          "Cloud detection signatures mapped directly to MITRE ATT&CK techniques",
          "Reduced SOC risk-prioritization latency by 40%",
        ],
        tech: ["AWS Lambda", "EventBridge", "Boto3", "Python", "MITRE ATT&CK"],
        repo: "aws-cloud-guardrail",
      },
      {
        title: "Cloud Threat Hunting with MITRE ATT&CK",
        icon: Cloud,
        description:
          "Cloud threat hunting platform that analyzes AWS CloudTrail logs and maps adversary behavior to MITRE ATT&CK for Cloud techniques.",
        highlights: [
          "Detection rules for suspicious AWS activity",
          "Simulated multi-stage cloud compromise with synthetic data",
          "Mapped detections to MITRE ATT&CK techniques",
          "Automated findings & investigation reports",
        ],
        tech: ["Python", "AWS CloudTrail", "MITRE ATT&CK", "Pandas"],
        repo: "aws-cloudtrail",
      },
    ],
  },
  {
    category: "AI & Agentic Security",
    icon: Bot,
    projects: [
      {
        title: "Agentic DevSecOps Guardrail & Remediation Engine",
        icon: Shield,
        description:
          "Autonomous DevSecOps pipeline that detects cloud infrastructure risks, routes remediation by severity, and safely validates fixes.",
        highlights: [
          "Automated infrastructure-as-code parsing, cloud misconfiguration detection, and patch remediation",
          "Dynamic risk routing using a One-Way vs. Two-Way Door framework",
          "Sandbox-tested low-risk code fixes before automated merge",
          "Human approval controls for high-risk IAM and privilege-escalation vulnerabilities",
        ],
        tech: ["LangGraph", "Claude 3.5 Sonnet", "Python", "Docker", "GitHub Actions"],
      },
      {
        title: "MCP Chat – CLI Assistant & Protocol Integrator",
        icon: Terminal,
        description:
          "Extensible command-line assistant that separates language-model orchestration from secure local tool execution through MCP.",
        highlights: [
          "Reduced developer context switching by 50%",
          "Integrated local tools through the Model Context Protocol",
          "Added dynamic @file references for targeted local context",
          "Improved response accuracy with focused file ingestion",
        ],
        tech: ["Python", "MCP SDK", "Claude API", "prompt-toolkit"],
        repo: "cli_project_COMPLETE",
      },
    ],
  },
  {
    category: "Endpoint & ICS Defense",
    icon: Cpu,
    projects: [
      {
        title: "Mini Endpoint Detection & Response",
        icon: Shield,
        description:
          "Lightweight endpoint monitoring solution improving visibility into system activity and detecting suspicious behavior.",
        highlights: [
          "Process monitoring functionality",
          "Endpoint security event logging",
          "Modular detection framework",
          "Low-level systems programming in C++",
        ],
        tech: ["C++", "Windows API"],
        repo: "Mini-EDR",
      },
      {
        title: "Secure ICS Telemetry & Detection Platform",
        icon: Cpu,
        description:
          "Industrial control system security platform monitoring telemetry, validating communications, and detecting malicious activity in real time.",
        highlights: [
          "HMAC-based telemetry validation",
          "Replay attack detection",
          "Anomaly detection for operational monitoring",
          "Zero Trust & Purdue Model principles",
        ],
        tech: ["Python", "Flask", "Streamlit", "Docker"],
        repo: "secure-ics-system",
      },
    ],
  },
  {
    category: "Enterprise Infrastructure",
    icon: Server,
    projects: [
      {
        title: "Nutanix Enterprise Infrastructure Lab",
        icon: Server,
        description:
          "Built and administered an enterprise virtualized environment supporting Windows infrastructure and Active Directory services.",
        highlights: [
          "Managed 2 Nutanix clusters & 7 VMs",
          "Active Directory migration to Windows Server 2025",
          "Configured WSUS & Windows Admin Center",
          "PowerShell Remoting & virtualization best practices",
        ],
        tech: ["Nutanix AHV", "Active Directory", "Windows Server", "PowerShell"],
      },
    ],
  },
];

const skills = {
  Languages: ["Python", "Java", "C++", "SQL", "Go", "JavaScript", "TypeScript"],
  Cybersecurity: [
    "Threat Detection",
    "Threat Hunting",
    "Vulnerability Assessment",
    "Security Monitoring",
    "Incident Response",
    "Security Analytics",
    "ICS Security",
    "Application Security",
    "OWASP Top 10",
    "Authentication & Authorization",
    "API Security",
    "Security Testing",
  ],
  "AI / ML Security": [
    "LLM Security & Red-Teaming",
    "Adversarial ML",
    "Anomaly Detection",
    "AI / ML for Cyber Deception",
    "Model Safety Evaluation",
  ],
  "Tools & Platforms": [
    "Git",
    "GitHub",
    "Docker",
    "Linux",
    "PowerShell",
    "Flask",
    "Streamlit",
    "Wireshark",
    "Burp Suite",
    "VS Code",
    "Postman",
    "Jupyter Notebook",
    "Nmap",
    "Splunk",
  ],
  "Cloud & Infrastructure": [
    "AWS",
    "Azure",
    "Active Directory",
    "Windows Server",
    "Nutanix AHV",
    "Virtualization",
    "PowerShell Remoting",
  ],
  "Frameworks & Libraries": ["Pandas", "NumPy", "Chart.js", "REST APIs"],
  "Security Concepts": [
    "MITRE ATT&CK",
    "Zero Trust Architecture",
    "Network Security",
    "Log Analysis",
    "Vulnerability Management",
    "Secure Software Development Lifecycle (SSDLC)",
  ],
};

const experience = [
  {
    role: "Student Data & Compliance Specialist",
    org: "Purdue Athletics",
    period: "Aug 2026 – Present",
    bullets: [
      "Monitor and record academic attendance and schedule compliance for Division I student-athletes across university lecture halls",
      "Maintain rigorous data accuracy and timeliness in logging daily records used by academic advisors, coaches, and compliance staff",
      "Handle sensitive student-athlete data in strict accordance with FERPA regulations and department confidentiality standards",
      "Coordinate with Academic Support Services to verify real-time roster statuses and resolve scheduling discrepancies",
    ],
  },
  {
    role: "Systems Security Engineering Intern",
    org: "Rolls-Royce",
    period: "May 2026 – Aug 2026",
    bullets: [
      "Develop security-focused solutions for industrial control systems",
      "Design telemetry monitoring and threat detection capabilities",
      "Conduct threat modeling and security analysis",
      "Create technical documentation and system architecture designs",
    ],
  },
  {
    role: "Cybersecurity Apprentice",
    org: "UpToStudy",
    period: "Jun 2026 – July 2026",
    bullets: [
      "Supported cybersecurity training and educational program operations",
      "Assisted with curriculum delivery and learner engagement initiatives",
      "Contributed to program logistics and technical content coordination",
    ],
  },
  {
    role: "LLM Security Researcher",
    org: "OpenAI Research Project",
    period: "Feb 2026 – Mar 2026",
    bullets: [
      "Evaluated Large Language Model security through adversarial prompt testing and red-team style assessments",
      "Developed and executed 50+ security-focused test cases analyzing hallucinations, prompt injection, and policy bypass behavior",
      "Documented security findings and model weaknesses through structured reporting",
      "Investigated AI safety and secure deployment considerations for generative AI systems",
    ],
  },
  {
    role: "Undergraduate Researcher",
    org: "NSWC Crane Division / Purdue Applied Research Institute (PARI)",
    period: "Aug 2025 – Jan 2026",
    bullets: [
      "Collaborated on a generative AI/ML system to synthesize realistic RF environments from Software Defined Radio (SDR) data",
      "Applied Generative Adversarial Networks (GANs) and diffusion models to RF signal analysis and cyber deception research",
      "Collected and analyzed real-world RF datasets using low-cost SDR hardware",
      "Worked alongside Purdue researchers and Department of Defense partners on cybersecurity-focused research initiatives",
    ],
  },
];

const leadership = [
  {
    role: "Co-Founder & Vice President",
    org: "Purdue LeetCode Club",
    period: "May 2026 – Present",
    bullets: [
      "Co-founded Purdue University's LeetCode Club to help students prepare for technical interviews and strengthen data structures and algorithms skills",
      "Organize coding workshops, technical interview preparation sessions, and collaborative problem-solving events",
      "Coordinate club operations, member recruitment, and executive board initiatives",
      "Foster a community focused on software engineering, cybersecurity, and technical career development",
    ],
  },
  {
    role: "Technology & Logistics Chair",
    org: "Gujarati Club Association at Purdue",
    period: "June 2026 – Dec 2026",
    bullets: [
      "Coordinate event logistics and operational planning for cultural and professional development events",
      "Manage technology resources and support event execution",
      "Guide committee members through event planning, scheduling, and organizational processes",
      "Track attendance and assist with member engagement initiatives",
    ],
  },
];

type ResearchEntry = {
  title: string;
  org: string;
  period: string;
  summary: string;
  focus: string[];
  repo?: string;
};

const GH_USER = "Anjaliiipatel";

const research: ResearchEntry[] = [
  {
    title: "Generative RF Environments for Cyber Deception",
    org: "NSWC Crane Division / Purdue Applied Research Institute (PARI)",
    period: "Aug 2025 – Jan 2026",
    summary:
      "Built a generative AI/ML pipeline that synthesizes realistic radio-frequency environments from Software Defined Radio captures, supporting cyber deception research alongside Purdue researchers and Department of Defense partners.",
    focus: ["Generative Adversarial Networks", "Diffusion Models", "SDR Signal Analysis", "Cyber Deception"],
  },
  {
    title: "LLM Security Evaluation & Adversarial Prompting",
    org: "OpenAI Research Project",
    period: "Feb 2026 – Mar 2026",
    summary:
      "Ran structured red-team style assessments against large language models, designing 50+ security-focused test cases that probe prompt injection, hallucination, and policy bypass behavior, then documented findings in structured security reports.",
    focus: ["Prompt Injection", "Policy Bypass", "Model Safety Evaluation", "Adversarial Prompting"],
    repo: "llm-prompt-evaluation",
  },
];

type GhRepo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
};

type GhStats = {
  repos: number;
  stars: number;
  followers: number;
  languages: { name: string; count: number }[];
  recent: GhRepo[];
};

const GH_CACHE_KEY = "lovable_gh_stats_v1";
const GH_CACHE_MS = 10 * 60 * 1000;

function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const days = Math.floor((Date.now() - then) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

async function loadGhStats(): Promise<GhStats> {
  const headers = { Accept: "application/vnd.github+json" };
  const [profileRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${GH_USER}`, { headers }),
    fetch(`https://api.github.com/users/${GH_USER}/repos?per_page=100&sort=updated`, { headers }),
  ]);
  if (!profileRes.ok || !reposRes.ok) throw new Error("github_unavailable");

  const profile = (await profileRes.json()) as { public_repos?: number; followers?: number };
  const repos = (await reposRes.json()) as GhRepo[];

  const counts = new Map<string, number>();
  let stars = 0;
  for (const r of repos) {
    stars += r.stargazers_count ?? 0;
    if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  }

  return {
    repos: profile.public_repos ?? repos.length,
    stars,
    followers: profile.followers ?? 0,
    languages: [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4),
    recent: repos
      .filter((r) => !/portfolio/i.test(r.name) && !/^professional-documents/i.test(r.name))
      .slice(0, 6),
  };
}

function GitHubActivity() {
  const [stats, setStats] = useState<GhStats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    try {
      const raw = window.sessionStorage.getItem(GH_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw) as { at: number; data: GhStats };
        if (Date.now() - cached.at < GH_CACHE_MS) {
          setStats(cached.data);
          return;
        }
      }
    } catch {
      /* cache miss */
    }

    loadGhStats()
      .then((data) => {
        if (!alive) return;
        setStats(data);
        try {
          window.sessionStorage.setItem(GH_CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
        } catch {
          /* storage unavailable */
        }
      })
      .catch(() => {
        if (alive) setFailed(true);
      });

    return () => {
      alive = false;
    };
  }, []);

  if (failed) return null;

  return (
    <div className="mb-12 rounded-xl border border-border bg-surface/60 backdrop-blur p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-primary">
          <FolderGit2 className="w-4 h-4" />
          <span>live from github</span>
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        </div>
        <a
          href={`https://github.com/${GH_USER}`}
          target="_blank"
          rel="noreferrer"
          onClick={() => void trackEvent("project_repo_click", { project: "profile" })}
          className="font-mono text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          @{GH_USER}
        </a>
      </div>

      {!stats ? (
        <div className="grid sm:grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 rounded-lg border border-border bg-background/40 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 mb-5">
            {[
              { key: "repos", icon: FolderGit2, value: stats.repos, label: "public repos" },
              { key: "stars", icon: Star, value: stats.stars, label: "stars" },
              { key: "followers", icon: Users, value: stats.followers, label: "followers" },
            ].map((s) => (
              <div key={s.key} className="p-4 rounded-lg border border-border bg-background/40">
                <div className="flex items-center gap-2 text-primary">
                  <s.icon className="w-4 h-4" />
                  <span className="text-xl font-semibold text-foreground">{s.value}</span>
                </div>
                <div className="mt-1 font-mono text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>

          {stats.languages.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span className="font-mono text-xs text-muted-foreground">languages</span>
              {stats.languages.map((l) => (
                <span
                  key={l.name}
                  className="text-xs font-mono px-2 py-1 rounded-md bg-secondary text-secondary-foreground border border-border"
                >
                  {l.name} <span className="text-primary">{l.count}</span>
                </span>
              ))}
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {stats.recent.map((r) => (
              <a
                key={r.name}
                href={r.html_url}
                target="_blank"
                rel="noreferrer"
                onClick={() => { void trackEvent('project_repo_click', { project: r.name }); if (canTrackPortfolio()) window.__lovableEvents?.track?.('project.project_repo_click', { area: 'github_activity' }); }}
                className="group p-4 rounded-lg border border-border bg-background/40 hover:border-primary/50 hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm truncate group-hover:text-primary transition-colors">{r.name}</span>
                  <Star className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                </div>
                <p className="mt-2 line-clamp-2 min-h-[2rem] text-xs text-muted-foreground leading-relaxed">
                  {r.description || "—"}
                </p>
                <div className="mt-2 flex items-center gap-3 font-mono text-xs text-muted-foreground">
                  {r.language && <span className="text-primary">{r.language}</span>}
                  <span>{timeAgo(r.pushed_at)}</span>
                </div>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Portfolio() {
  const [showGate, setShowGate] = useState(true);
  useEffect(() => {
    if (!showGate) {
      void trackPageView('/');
      return startPortfolioTelemetry();
    }
  }, [showGate]);
  if (showGate) return <VisitorGate onContinue={() => setShowGate(false)} />;
  return (
    <div className="min-h-screen">
      {/* NAV */}

      <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border">

        <nav className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="#top" className="flex items-center gap-2 font-mono text-sm">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-primary">~/</span>
            <span className="text-foreground">anjali.patel</span>
            <span className="text-primary animate-pulse">_</span>
          </a>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground font-mono">
            <a href="#about" className="hover:text-primary transition-colors">about</a>
            <a href="#projects" className="hover:text-primary transition-colors">projects</a>
            <a href="#research" className="hover:text-primary transition-colors">research</a>
            <a href="#experience" className="hover:text-primary transition-colors">experience</a>
            <a href="#leadership" className="hover:text-primary transition-colors">leadership</a>
            <a href="#skills" className="hover:text-primary transition-colors">skills</a>
            <a href="#contact" className="hover:text-primary transition-colors">contact</a>
          </div>
          <a
            href="mailto:anjalipatel0621@gmail.com"
            onClick={() => { void trackEvent('contact_email_click'); if (canTrackPortfolio()) window.__lovableEvents?.track?.('project.contact_email_click', {}); }}
            className="hidden sm:inline-flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-md border border-primary/40 text-primary hover:bg-primary/10 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" /> get in touch
          </a>
        </nav>
      </header>

      {/* HERO */}
      <section id="top" className="relative bg-hero overflow-hidden">
        <FloatingOrbs />
        <div className="max-w-6xl mx-auto px-6 pt-24 pb-32 grid lg:grid-cols-[1.6fr_1fr] gap-12 lg:gap-16 items-center relative">
          <div style={{ animation: "reveal-up 800ms cubic-bezier(0.22,1,0.36,1) both" }}>
          <div className="font-mono text-xs text-primary mb-6 flex items-center gap-2">
            <span className="relative inline-flex">
              <span className="inline-block w-2 h-2 rounded-full bg-primary" />
              <span className="absolute inset-0 rounded-full pulse-ring" />
            </span>
            <span>STATUS: Available for Summer 2027 internships</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.05] max-w-4xl">
            <span className="text-gradient">Anjali Patel</span>
          </h1>
          <p
            className="mt-6 text-xl md:text-2xl text-muted-foreground max-w-3xl leading-relaxed"
            style={{ animation: "reveal-up 900ms 120ms cubic-bezier(0.22,1,0.36,1) both" }}
          >
            Cybersecurity & security engineering student building practical defenses across{" "}
            <span className="text-foreground">cloud</span>,{" "}
            <span className="text-foreground">endpoints</span>, and{" "}
            <span className="text-foreground">industrial control systems</span>.
          </p>

          <div
            className="mt-8 font-mono text-sm text-muted-foreground"
            style={{ animation: "reveal-up 900ms 220ms cubic-bezier(0.22,1,0.36,1) both" }}
          >
            <span className="text-primary">$</span> <TypeLine text="locate anjali --role security-engineer" />
          </div>

          <div
            className="mt-6 flex flex-wrap items-center gap-4 text-sm font-mono text-muted-foreground"
            style={{ animation: "reveal-up 900ms 320ms cubic-bezier(0.22,1,0.36,1) both" }}
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-primary" /> Purdue University
            </span>
            <span className="text-border">/</span>
            <span>B.S. Computer & Information Technology</span>
            <span className="text-border">/</span>
            <span>B.S. Digital Criminology</span>
          </div>

          <div
            className="mt-10 flex flex-wrap gap-3"
            style={{ animation: "reveal-up 900ms 420ms cubic-bezier(0.22,1,0.36,1) both" }}
          >
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 px-5 py-3 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 transition glow hover:-translate-y-0.5 duration-300"
            >
              <Terminal className="w-4 h-4 transition-transform group-hover:rotate-12" /> View Projects
            </a>
            <a
              href="https://github.com/Anjaliiipatel"
              onClick={() => { void trackEvent('contact_github_click'); if (canTrackPortfolio()) window.__lovableEvents?.track?.('project.contact_github_click', {}); }}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-border bg-surface hover:border-primary/50 hover:-translate-y-0.5 transition-all duration-300"
            >
              <Github className="w-4 h-4" /> GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/anjali-patelll/"
              onClick={() => { void trackEvent('contact_linkedin_click'); if (canTrackPortfolio()) window.__lovableEvents?.track?.('project.contact_linkedin_click', {}); }}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-border bg-surface hover:border-primary/50 hover:-translate-y-0.5 transition-all duration-300"
            >
              <Linkedin className="w-4 h-4" /> LinkedIn
            </a>
            <div className="inline-flex rounded-md border border-border bg-surface overflow-hidden hover:border-primary/50 hover:-translate-y-0.5 transition-all duration-300">
              <a
                href={resumePdf.url}
                target="_blank"
                rel="noreferrer"
                onClick={() => { void trackEvent('resume_view'); if (canTrackPortfolio()) window.__lovableEvents?.track?.('project.resume_view', {}); }}
                className="inline-flex items-center gap-2 px-5 py-3 hover:text-primary transition-colors"
              >
                <FileText className="w-4 h-4" /> View Resume
              </a>
              <span className="w-px bg-border" />
              <a
                href={resumePdf.url}
                download="Anjali_Patel_Resume.pdf"
                aria-label="Download resume"
                title="Download resume"
                onClick={() => { void trackEvent('resume_download'); if (canTrackPortfolio()) window.__lovableEvents?.track?.('project.resume_download', {}); }}
                className="inline-flex items-center px-3 hover:text-primary transition-colors"
              >
                <ArrowUpRight className="w-4 h-4 rotate-90" />
              </a>
            </div>
          </div>

          </div>

          {/* Headshot */}
          <div
            className="relative mx-auto lg:mx-0 w-full max-w-sm float"
            style={{ animation: "reveal-up 1000ms 200ms cubic-bezier(0.22,1,0.36,1) both, float-y 6s ease-in-out 1s infinite" }}
          >
            <div className="absolute -inset-4 bg-gradient-to-br from-primary/30 to-accent/20 blur-2xl rounded-full" />
            <div className="relative aspect-square rounded-2xl overflow-hidden border border-primary/40 shadow-card glow group">
              <img
                src={headshot.url}
                alt="Anjali Patel headshot"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="eager"
              />
              {/* scanline */}
              <div
                className="absolute inset-x-0 h-24 pointer-events-none bg-gradient-to-b from-transparent via-primary/20 to-transparent"
                style={{ animation: "scan 4s linear infinite" }}
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-primary/20 rounded-2xl pointer-events-none" />
            </div>
            <div className="mt-4 font-mono text-xs text-muted-foreground text-center lg:text-left">
              <span className="text-primary">$</span> whoami → anjali.patel
              <span className="blink-caret text-primary">█</span>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <Section id="about" label="01" title="About">
        <div className="grid md:grid-cols-3 gap-10">
          <div className="md:col-span-2 space-y-5 text-lg text-muted-foreground leading-relaxed">
            <p>
              I'm a double-degree student at Purdue University studying{" "}
              <span className="text-foreground">Computer and Information Technology</span> and{" "}
              <span className="text-foreground">Digital Criminology</span>, pursuing a career in
              cybersecurity and security engineering. My interests span{" "}
              <span className="text-foreground">cloud security</span>,{" "}
              <span className="text-foreground">threat detection</span>,{" "}
              <span className="text-foreground">vulnerability management</span>,{" "}
              <span className="text-foreground">endpoint security</span>, and{" "}
              <span className="text-foreground">ICS security</span>.
            </p>
            <p>
              Combining technical security skills with a criminology lens, I'm especially interested in
              understanding adversary behavior, digital investigations, and the human factors behind cyber
              incidents. Through internships, apprenticeships, and independent projects, I've built
              experience in security monitoring, detection engineering, cloud threat hunting, secure system
              design, and enterprise infrastructure administration. I enjoy building practical security
              solutions that help organizations identify, investigate, and respond to cyber threats.
            </p>
          </div>
          <div className="space-y-4">
            <div className="p-5 rounded-lg border border-border bg-surface">
              <div className="text-xs font-mono text-primary mb-3 uppercase tracking-wider">Education</div>
              <div className="font-semibold">Purdue University</div>
              <div className="text-sm text-muted-foreground">B.S. Computer & Information Technology</div>
              <div className="text-sm text-muted-foreground">B.S. Digital Criminology</div>
              <div className="text-xs font-mono text-primary mt-3">Expected May 2028</div>
            </div>
            <div className="p-5 rounded-lg border border-border bg-surface">
              <div className="text-xs font-mono text-primary mb-4 uppercase tracking-wider">Certifications</div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <img
                    src={isc2Badge.url}
                    alt="ISC2 Certified in Cybersecurity badge"
                    className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                    loading="lazy"
                    width={48}
                    height={48}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium">ISC2 Certified in Cybersecurity</div>
                    <div className="text-xs text-muted-foreground">ISC2 · August 2026</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <img
                    src={awsBadge.url}
                    alt="AWS Certified Cloud Practitioner badge"
                    className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                    loading="lazy"
                    width={48}
                    height={48}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium">AWS Certified Cloud Practitioner</div>
                    <div className="text-xs text-muted-foreground">Amazon Web Services · June 2026</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <img
                    src={anthropicBadge.url}
                    alt="Claude Certified Architect - Foundations badge"
                    className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                    loading="lazy"
                    width={48}
                    height={48}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium">Claude Certified Architect - Foundations</div>
                    <div className="text-xs text-muted-foreground">Anthropic · August 2026</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* PROJECTS */}
      <Section id="projects" label="02" title="Featured Projects">
        <GitHubActivity />
        <div className="space-y-12">
          {projectSections.map((section) => {
            const SectionIcon = section.icon;
            return (
              <div key={section.category}>
                <div className="flex items-center gap-3 mb-5">
                  <SectionIcon className="w-4 h-4 text-primary" />
                  <h3 className="font-mono text-sm text-primary uppercase tracking-wider">
                    {section.category}
                  </h3>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  {section.projects.map((p, idx) => {
                    const Icon = p.icon;
                    return (
                      <RevealCard key={p.title} delay={idx * 90}>
                      <article
                        className="group relative h-full p-6 rounded-xl border border-border bg-surface hover:border-primary/50 transition-all duration-300 shadow-card hover:-translate-y-1.5 hover:shadow-[0_20px_50px_-10px_oklch(0.82_0.17_175/0.25)]"
                      >
                        <div className="flex items-start justify-between gap-4 mb-4">
                          <div className="w-11 h-11 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
                            <Icon className="w-5 h-5" />
                          </div>
                        </div>
                        <h4 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                          {p.title}
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed mb-4">{p.description}</p>
                        <ul className="space-y-1.5 mb-5">
                          {p.highlights.map((h) => (
                            <li key={h} className="text-sm text-muted-foreground flex gap-2">
                              <span className="text-primary font-mono mt-0.5">▸</span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-1.5">
                          {p.tech.map((t) => (
                            <span
                              key={t}
                              className="text-xs font-mono px-2 py-1 rounded-md bg-secondary text-secondary-foreground border border-border"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                        {p.repo && (
                          <a
                            href={`https://github.com/${GH_USER}/${p.repo}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => { void trackEvent('project_repo_click', { project: p.title }); if (canTrackPortfolio()) window.__lovableEvents?.track?.('project.project_repo_click', { area: 'portfolio' }); }}
                            className="mt-5 inline-flex items-center gap-2 text-xs font-mono text-primary hover:underline underline-offset-4"
                          >
                            <Github className="w-3.5 h-3.5" /> View source
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        )}
                      </article>
                      </RevealCard>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* RESEARCH */}
      <Section id="research" label="03" title="Research">
        <div className="space-y-5">
          {research.map((r) => (
            <div
              key={r.title}
              className="p-6 rounded-xl border border-border bg-surface hover:border-primary/40 transition"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold">{r.title}</h3>
                  <div className="text-primary font-mono text-sm">{r.org}</div>
                </div>
                <span className="text-xs font-mono text-muted-foreground">{r.period}</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">{r.summary}</p>
              <div className="flex flex-wrap items-center gap-2">
                {r.focus.map((f) => (
                  <span
                    key={f}
                    className="text-xs font-mono px-2 py-1 rounded-md bg-secondary text-secondary-foreground border border-border"
                  >
                    {f}
                  </span>
                ))}
                {r.repo && (
                  <a
                    href={`https://github.com/${GH_USER}/${r.repo}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => { void trackEvent('project_repo_click', { project: r.title }); if (canTrackPortfolio()) window.__lovableEvents?.track?.('project.project_repo_click', { area: 'research' }); }}
                    className="ml-auto inline-flex items-center gap-1.5 text-xs font-mono text-primary hover:underline underline-offset-4"
                  >
                    <Github className="w-3.5 h-3.5" /> Read the evaluation notes
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* EXPERIENCE */}
      <Section id="experience" label="04" title="Technical Experience">
        <div className="space-y-4">
          {experience.map((e) => (
            <div
              key={e.role}
              className="p-6 rounded-xl border border-border bg-surface hover:border-primary/40 transition"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{e.role}</h3>
                  <div className="text-primary font-mono text-sm">{e.org}</div>
                </div>
                <span className="text-xs font-mono text-muted-foreground">{e.period}</span>
              </div>
              <ul className="space-y-2">
                {e.bullets.map((b) => (
                  <li key={b} className="text-sm text-muted-foreground flex gap-2.5">
                    <span className="text-primary font-mono mt-0.5">▸</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* LEADERSHIP */}
      <Section id="leadership" label="05" title="Leadership Experience">
        <div className="space-y-4">
          {leadership.map((e) => (
            <div
              key={e.role + e.org}
              className="p-6 rounded-xl border border-border bg-surface hover:border-primary/40 transition"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{e.role}</h3>
                  <div className="text-primary font-mono text-sm">{e.org}</div>
                </div>
                <span className="text-xs font-mono text-muted-foreground">{e.period}</span>
              </div>
              <ul className="space-y-2">
                {e.bullets.map((b) => (
                  <li key={b} className="text-sm text-muted-foreground flex gap-2.5">
                    <span className="text-primary font-mono mt-0.5">▸</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* SKILLS */}
      <Section id="skills" label="06" title="Technical Skills">
        <div className="grid sm:grid-cols-2 gap-5">
          {Object.entries(skills).map(([category, items]) => (
            <div key={category} className="p-6 rounded-xl border border-border bg-surface">
              <div className="text-xs font-mono text-primary uppercase tracking-wider mb-4">
                {category}
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((s) => (
                  <span
                    key={s}
                    className="text-sm px-3 py-1.5 rounded-md bg-background border border-border hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* CONTACT */}
      <Section id="contact" label="07" title="Let's Connect">
        <div className="rounded-2xl border border-border bg-surface p-10 md:p-14 text-center shadow-card relative overflow-hidden">
          <div className="absolute inset-0 bg-hero opacity-60 pointer-events-none" />
          <div className="relative">
            <p className="font-mono text-xs text-primary mb-4">
              {"> initiate_connection --target=anjali"}
            </p>
            <h3 className="text-3xl md:text-4xl font-bold mb-4 text-gradient">
              Open to Summer 2027 internships
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
              {"\n"}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <ContactLink href="mailto:anjalipatel0621@gmail.com" icon={Mail} label="Email" event="contact_email_click" />
              <ContactLink href="https://www.linkedin.com/in/anjali-patelll/" icon={Linkedin} label="LinkedIn" event="contact_linkedin_click" />
              <ContactLink href="https://github.com/Anjaliiipatel" icon={Github} label="GitHub" event="contact_github_click" />
            </div>
          </div>
        </div>
      </Section>

      {/* FOOTER */}
      <footer className="border-t border-border mt-20">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-muted-foreground">
          <span>© {new Date().getFullYear()} Anjali Patel</span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            system online
          </span>
        </div>
      </footer>
    </div>
  );
}

function Section({
  id,
  label,
  title,
  children,
}: {
  id: string;
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <section id={id} className="max-w-6xl mx-auto px-6 py-24 scroll-mt-20">
      <div
        ref={ref}
        className="reveal"
        style={visible ? { opacity: 1, transform: "translateY(0)" } : undefined}
      >
        <div className="flex items-center gap-4 mb-12">
          <span className="font-mono text-sm text-primary">{label}.</span>
          <h2 className="text-3xl md:text-4xl font-bold">{title}</h2>
          <div className="flex-1 h-px bg-border" />
        </div>
        {children}
      </div>
    </section>
  );
}

function RevealCard({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className="reveal"
      style={
        visible
          ? { opacity: 1, transform: "translateY(0)", transitionDelay: `${delay}ms` }
          : { transitionDelay: `${delay}ms` }
      }
    >
      {children}
    </div>
  );
}

function TypeLine({ text }: { text: string }) {
  const [out, setOut] = useState("");
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i++;
      setOut(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 38);
    return () => clearInterval(id);
  }, [text]);
  return (
    <span>
      {out}
      <span className="blink-caret text-primary">█</span>
    </span>
  );
}

function FloatingOrbs() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div
        className="absolute -top-32 -left-20 w-[28rem] h-[28rem] rounded-full bg-primary/10 blur-3xl"
        style={{ animation: "float-y 9s ease-in-out infinite" }}
      />
      <div
        className="absolute top-40 -right-24 w-[24rem] h-[24rem] rounded-full bg-accent/15 blur-3xl"
        style={{ animation: "float-y 11s ease-in-out 1.5s infinite" }}
      />
    </div>
  );
}

function ContactLink({
  href,
  icon: Icon,
  label,
  event,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  event?: "contact_email_click" | "contact_linkedin_click" | "contact_github_click";
}) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      onClick={() => {
        if (!event) return;
        void trackEvent(event);
        if (!canTrackPortfolio()) return;
        if (event === 'contact_email_click') window.__lovableEvents?.track?.('project.contact_email_click', {});
        if (event === 'contact_linkedin_click') window.__lovableEvents?.track?.('project.contact_linkedin_click', {});
        if (event === 'contact_github_click') window.__lovableEvents?.track?.('project.contact_github_click', {});
      }}
      className="group inline-flex items-center gap-2 px-5 py-3 rounded-md bg-background border border-border hover:border-primary hover:text-primary transition-all"
    >
      <Icon className="w-4 h-4" />
      <span className="font-medium">{label}</span>
      {external ? (
        <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
      ) : (
        <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
      )}
    </a>
  );
}
