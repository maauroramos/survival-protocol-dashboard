import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { ChevronDown, ChevronsLeft, ChevronsRight, CircleHelp, FileText, Home, LayoutGrid, Send, Trophy, WalletCards } from "lucide-react";

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
    <path d="M18.244 2H21.5l-7.51 8.58L23 22h-6.86l-5.37-7.02L4.6 22H1.34l8.04-9.19L1 2h7.02l4.85 6.43L18.24 2Zm-1.2 18h1.9L7.05 4H5.04l12 16Z" />
  </svg>
);
import { Countdown } from "./Countdown";
import logoUrl from "@/assets/logo.png";
import { useT, type Lang } from "@/lib/i18n";

type NavIcon = ComponentType<{ className?: string }>;

type Tab =
  | { kind: "link"; to: string; labelKey: string; icon: NavIcon }
  | { kind: "group"; id: string; labelKey: string; icon: NavIcon; children: { to: string; labelKey: string; icon: NavIcon }[] };

const tabs: Tab[] = [
  { kind: "link", to: "/", labelKey: "nav.home", icon: Home },
  {
    kind: "group",
    id: "live",
    labelKey: "nav.tournamentLive",
    icon: Trophy,
    children: [
      { to: "/tournament", labelKey: "nav.overview", icon: LayoutGrid },
      { to: "/bracket", labelKey: "nav.bracket", icon: Trophy },
      { to: "/tokens", labelKey: "nav.tokens", icon: WalletCards },
    ],
  },
  { kind: "link", to: "/portfolio", labelKey: "nav.portfolio", icon: WalletCards },
  { kind: "link", to: "/how-it-works", labelKey: "nav.howItWorks", icon: CircleHelp },
];

const LANGS = [
  { code: "EN", label: "English", cc: "gb" },
  { code: "ES", label: "Español", cc: "es" },
  { code: "HI", label: "हिन्दी", cc: "in" },
  { code: "ZH", label: "中文", cc: "cn" },
] as const;

const FlagImg = ({ cc, className }: { cc: string; className?: string }) => (
  <img
    src={`https://flagcdn.com/w40/${cc}.png`}
    srcSet={`https://flagcdn.com/w80/${cc}.png 2x`}
    width={20}
    height={14}
    alt=""
    aria-hidden="true"
    loading="lazy"
    className={`inline-block h-[14px] w-[20px] shrink-0 rounded-[2px] object-cover ring-1 ring-white/15 ${className ?? ""}`}
  />
);

const WHITEPAPER_URL = "https://survive-the-flux.lovable.app/whitepaper.pdf";
const TWITTER_URL = "https://twitter.com/SurvivesFun";
const TELEGRAM_URL = "https://t.me/SurvivesFun";

export function Navbar({ collapsed, onCollapsedChange }: { collapsed: boolean; onCollapsedChange: (collapsed: boolean) => void }) {
  const { location } = useRouterState();
  const path = location.pathname;
  const { lang, setLang, t: t_ } = useT();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ live: true });
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev };
      for (const tab of tabs) {
        if (tab.kind === "group" && tab.children.some((c) => c.to === path)) {
          next[tab.id] = true;
        }
      }
      return next;
    });
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const pickLang = (code: Lang) => {
    setLang(code);
    setLangOpen(false);
  };

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  return (
    <aside
      className={`absolute bottom-0 left-0 top-0 z-50 hidden flex-col gap-2 border-r border-border/40 bg-background/40 py-5 backdrop-blur-xl transition-[width,padding] duration-300 lg:flex ${
        collapsed ? "w-[72px] px-2" : "w-[220px] px-4"
      }`}
    >
      <Link
        to="/"
        className={`group flex items-center px-2 ${collapsed ? "justify-center" : "justify-start gap-2"}`}
        title="Survives.fun"
      >
        <img
          src={logoUrl}
          alt="Survives.fun logo"
          className="h-7 w-7 shrink-0 object-contain transition-transform duration-300 group-hover:scale-105"
        />
        {!collapsed && (
          <span className="text-sm font-black uppercase tracking-wider text-foreground transition-colors group-hover:text-lime">
            SURVIVES<span className="text-lime">.fun</span>
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={() => onCollapsedChange(!collapsed)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="mx-auto mt-1 flex h-7 w-7 items-center justify-center rounded-lg border border-border/40 bg-background/30 text-muted-foreground transition hover:border-lime/50 hover:text-foreground"
      >
        {collapsed ? <ChevronsRight className="h-3.5 w-3.5" /> : <ChevronsLeft className="h-3.5 w-3.5" />}
      </button>

      <nav className={`mt-4 flex flex-col gap-1 ${collapsed ? "items-center" : ""}`}>
        {tabs.map((t) => {
          if (t.kind === "link") {
            const active = path === t.to;
            const Icon = t.icon;
            return (
              <Link
                key={t.to}
                to={t.to}
                title={t_(t.labelKey)}
                className={`relative flex items-center gap-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider ${
                  collapsed ? "h-10 w-10 justify-center px-0 py-0" : "px-3 py-2"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-xl bg-lime"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span
                  className={`relative z-10 flex items-center gap-2 transition-colors ${
                    active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span>{t_(t.labelKey)}</span>}
                </span>
              </Link>
            );
          }

          const isOpen = openGroups[t.id] ?? false;
          const hasActiveChild = t.children.some((c) => c.to === path);
          const Icon = t.icon;
          return (
            <div key={t.id} className={`flex flex-col ${collapsed ? "items-center" : ""}`}>
              <button
                type="button"
                onClick={() => !collapsed && setOpenGroups((p) => ({ ...p, [t.id]: !p[t.id] }))}
                title={t_(t.labelKey)}
                className={`flex items-center rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                  collapsed ? "h-10 w-10 justify-center px-0 py-0" : "justify-between px-3 py-2"
                } ${
                  hasActiveChild ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2">
                  {hasActiveChild && !collapsed && <span className="h-1.5 w-1.5 rounded-full bg-lime glow-lime" />}
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && t_(t.labelKey)}
                </span>
                {!collapsed && <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />}
              </button>
              {(isOpen || collapsed) && (
                <div className={`${collapsed ? "mt-1 flex flex-col items-center gap-1" : "ml-2 mt-1 flex flex-col gap-0.5 border-l border-border/40 pl-2"}`}>
                  {t.children.map((c) => {
                    const active = path === c.to;
                    const ChildIcon = c.icon;
                    return (
                      <Link
                        key={c.to}
                        to={c.to}
                        title={t_(c.labelKey)}
                        className={`flex items-center gap-2 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                          collapsed ? "h-9 w-9 justify-center px-0 py-0" : "px-3 py-1.5"
                        } ${
                          active
                            ? "bg-lime/15 text-lime"
                            : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                        }`}
                      >
                        <ChildIcon className="h-3.5 w-3.5 shrink-0" />
                        {!collapsed && t_(c.labelKey)}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t border-border/40 pt-4">
        {!collapsed && <Countdown compact />}

        <div className={`flex gap-2 ${collapsed ? "flex-col items-center" : ""}`}>
          <a
            href={TWITTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="X"
            className={`flex items-center justify-center rounded-full border border-border/60 bg-background/40 text-muted-foreground transition hover:border-lime/50 hover:text-foreground ${collapsed ? "h-9 w-9" : "flex-1 px-3 py-2"}`}
          >
            <XIcon className="h-3.5 w-3.5" />
          </a>
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Telegram"
            className={`flex items-center justify-center rounded-full border border-border/60 bg-background/40 text-muted-foreground transition hover:border-lime/50 hover:text-foreground ${collapsed ? "h-9 w-9" : "flex-1 px-3 py-2"}`}
          >
            <Send className="h-3.5 w-3.5" />
          </a>
          <a
            href={WHITEPAPER_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Whitepaper"
            className={`flex items-center justify-center rounded-full border border-border/60 bg-background/40 text-muted-foreground transition hover:border-lime/50 hover:text-foreground ${collapsed ? "h-9 w-9" : "flex-1 px-3 py-2"}`}
          >
            <FileText className="h-3.5 w-3.5" />
          </a>
        </div>

        <div ref={langRef} className="relative">
          <button
            type="button"
            onClick={() => setLangOpen((v) => !v)}
            className={`flex w-full items-center rounded-full border border-border/60 bg-background/40 text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition hover:border-lime/50 hover:text-foreground ${
              collapsed ? "h-9 justify-center px-0 py-0" : "justify-between px-3 py-2"
            }`}
          >
            <span className="flex items-center gap-2">
              <FlagImg cc={current.cc} />
              {!collapsed && current.code}
            </span>
            {!collapsed && <ChevronDown className={`h-3 w-3 transition-transform ${langOpen ? "rotate-180" : ""}`} />}
          </button>
          {langOpen && (
            <div className={`absolute bottom-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-border/60 bg-background/95 shadow-2xl backdrop-blur-xl ${collapsed ? "left-0 w-44" : "left-0 right-0"}`}>
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => pickLang(l.code)}
                  className={`flex w-full items-center gap-2 border-b border-border/30 px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider transition-colors last:border-b-0 ${
                    l.code === lang
                      ? "bg-lime/15 text-lime"
                      : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                  }`}
                >
                  <FlagImg cc={l.cc} />
                  <span className="flex-1">{l.label}</span>
                  <span className="text-[9px] opacity-60">{l.code}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}