import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  TrendingDown,
  TrendingUp,
  Users,
  Droplets,
  Coins,
  ShoppingCart,
  Activity,
  Flame,
  Snowflake,
  Skull,
  Zap,
  Crown,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { allTeams, flagUrl, groups, matches, activityEvents, type Team } from "@/lib/survives-data";
import { StatusBadge } from "@/components/StatusBadge";

export const Route = createFileRoute("/tokens_/$code")({
  head: ({ params }) => ({
    meta: [{ title: `$${params.code} — Survival Token` }],
  }),
  loader: ({ params }) => {
    const team = allTeams.find((t) => t.code.toUpperCase() === params.code.toUpperCase());
    if (!team) throw notFound();
    const group = groups.find((g) => g.teams.some((t) => t.code === team.code));
    return { team, group };
  },
  component: TokenDetail,
  notFoundComponent: () => (
    <div className="flex h-full items-center justify-center p-8">
      <div className="text-center">
        <h1 className="font-display text-2xl font-black">Token not found</h1>
        <Link to="/tokens" className="mt-3 inline-block text-xs font-bold uppercase tracking-widest text-lime hover:underline">
          ← Back to leaderboard
        </Link>
      </div>
    </div>
  ),
});

function TokenDetail() {
  const { team, group } = Route.useLoaderData();
  const down = team.change24h < 0;
  const accent = group?.color ?? "oklch(0.7 0.2 145)";
  const [bought, setBought] = useState(false);

  const series = useMemo(() => {
    let seed = 0;
    for (let i = 0; i < team.code.length; i++) seed += team.code.charCodeAt(i);
    const pts: number[] = [];
    for (let i = 0; i < 48; i++) {
      const noise = (Math.sin(seed + i * 0.7) + Math.cos(seed * 0.3 + i * 1.3)) * 0.02;
      const trend = (team.change24h / 100) * (i / 47) * team.price;
      pts.push(Math.max(0.00001, team.price * 0.92 + trend + noise * team.price));
    }
    pts.push(team.price);
    return pts;
  }, [team.code, team.price, team.change24h]);

  const teamMatches = useMemo(
    () => matches.filter((m) => m.home === team.code || m.away === team.code),
    [team.code],
  );
  const teamActivity = useMemo(
    () => activityEvents.filter((e) => e.team === team.code).slice(0, 6),
    [team.code],
  );

  const holders = useMemo(() => {
    const seed = team.code.charCodeAt(0) + team.code.charCodeAt(1);
    return Array.from({ length: 6 }).map((_, i) => {
      const pct = +(28 - i * 3.5 + ((seed + i * 7) % 5)).toFixed(2);
      const addr = `0x${((seed * 9301 + i * 49297) % 233280).toString(16).padStart(4, "0")}…${((seed + i * 131) % 65535).toString(16).padStart(4, "0")}`;
      return { addr, pct, holding: (team.marketCap * pct) / 100 };
    });
  }, [team.code, team.marketCap]);

  return (
    <div className="scroll-y h-full w-full overflow-y-auto px-4 pb-10 md:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-5 py-6">
        <Link
          to="/tokens"
          className="inline-flex items-center gap-1.5 self-start text-[10px] font-black uppercase tracking-widest text-muted-foreground transition hover:text-lime"
        >
          <ArrowLeft className="h-3 w-3" /> Leaderboard
        </Link>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-white/10 p-6 md:p-8"
          style={{
            background: `linear-gradient(135deg, color-mix(in oklab, ${accent} 40%, #0a0a0a) 0%, color-mix(in oklab, ${accent} 15%, #050505) 100%)`,
            boxShadow: `0 14px 50px -20px ${accent}`,
          }}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
            <img
              src={flagUrl(team.code, 320)}
              alt={team.code}
              className="h-20 w-32 rounded-lg bg-black/40 object-cover ring-2 ring-white/15 md:h-28 md:w-44"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.35em] text-white/70">
                {group && <span>Group {group.letter}</span>}
                <span>·</span>
                <span>WC2026</span>
              </div>
              <h1 className="mt-1 font-display text-4xl font-black uppercase tracking-tight text-white md:text-6xl">
                ${team.code}
              </h1>
              <p className="mt-1 text-sm font-semibold uppercase tracking-widest text-white/70">
                {team.name}
              </p>
            </div>
            <div className="flex items-center gap-3 md:flex-col md:items-end">
              <StatusBadge status={team.status} />
              <div className={`flex items-center gap-1 font-mono text-lg font-black ${down ? "text-fallen" : "text-lime"}`}>
                {down ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
                {team.change24h > 0 ? "+" : ""}{team.change24h}%
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Market Cap" value={`$${(team.marketCap / 1000).toFixed(1)}k`} Icon={Coins} />
          <Stat label="Price" value={`$${team.price.toFixed(5)}`} Icon={TrendingUp} />
          <Stat label="Holders" value={`${(team.holders / 1000).toFixed(1)}k`} Icon={Users} />
          <Stat label="Liquidity" value={`${team.liquidity}%`} Icon={Droplets} />
        </div>

        {/* Buy CTA */}
        <div className="flex flex-col gap-2 rounded-2xl border border-lime/20 bg-lime/[0.04] p-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-lime">Trade</div>
            <div className="font-mono text-xs text-muted-foreground">
              Survival token · {team.status === "fallen" ? "market closed" : "open market"}
            </div>
          </div>
          <button
            onClick={() => {
              setBought(true);
              setTimeout(() => setBought(false), 1800);
            }}
            disabled={team.status === "fallen"}
            className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-full bg-lime px-5 py-2.5 text-xs font-black uppercase tracking-widest text-primary-foreground transition enabled:glow-lime enabled:hover:scale-[1.03] disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50"
          >
            {bought ? <CheckCircle2 className="h-3.5 w-3.5" /> : <ShoppingCart className="h-3.5 w-3.5" />}
            {bought ? "Order Sent" : `Buy $${team.code}`}
          </button>
        </div>

        {/* Price chart */}
        <div className="glass-strong rounded-2xl border border-white/5 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Price · 24h</h2>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-black">${team.price.toFixed(5)}</span>
                <span className={`font-mono text-xs font-bold ${down ? "text-fallen" : "text-lime"}`}>
                  {team.change24h > 0 ? "+" : ""}{team.change24h}%
                </span>
              </div>
            </div>
            <div className="hidden gap-1 rounded-full border border-border/60 bg-background/40 p-0.5 sm:flex">
              {["24H", "7D", "30D"].map((t, i) => (
                <span
                  key={t}
                  className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                    i === 0 ? "bg-lime text-primary-foreground" : "text-muted-foreground"
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
          <TradingViewChart
            symbol={(team as Team & { tvSymbol?: string }).tvSymbol}
            fallback={<Sparkline data={series} down={down} accent={accent} />}
          />
        </div>

        {/* Matches + Holders */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="glass-strong rounded-2xl border border-white/5 p-4">
            <h2 className="mb-3 text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">
              {team.code} · Fixtures
            </h2>
            {teamMatches.length === 0 ? (
              <p className="text-xs text-muted-foreground">No upcoming fixtures.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {teamMatches.map((m) => {
                  const opp = m.home === team.code ? m.away : m.home;
                  const isHome = m.home === team.code;
                  const date = new Date(m.kickoff);
                  return (
                    <Link
                      key={m.id}
                      to="/tokens/$code"
                      params={{ code: opp }}
                      className="flex items-center gap-3 rounded-lg border border-white/5 bg-black/30 px-3 py-2 transition hover:border-lime/30 hover:bg-black/50"
                    >
                      <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] font-black text-white/70">
                        GR {m.group}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-white/60">{isHome ? "vs" : "@"}</span>
                      <img src={flagUrl(opp, 40)} alt="" className="h-4 w-6 rounded-[1px] object-cover" />
                      <span className="font-mono text-xs font-black text-white">{opp}</span>
                      <span className="ml-auto flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="glass-strong rounded-2xl border border-white/5 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Top Holders</h2>
              <span className="font-mono text-[10px] text-muted-foreground">{(team.holders / 1000).toFixed(1)}k total</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {holders.map((h, i) => (
                <div key={h.addr} className="relative flex items-center gap-2 overflow-hidden rounded-lg bg-black/30 px-2.5 py-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/5 font-mono text-[9px] font-black text-white/70">
                    {i + 1}
                  </span>
                  {i === 0 && <Crown className="h-3 w-3 shrink-0 text-lime" />}
                  <span className="font-mono text-[11px] text-white/90">{h.addr}</span>
                  <span className="ml-auto font-mono text-[10px] text-white/60">${(h.holding / 1000).toFixed(1)}k</span>
                  <span className="w-12 text-right font-mono text-[10px] font-bold text-lime">{h.pct}%</span>
                  <div className="absolute bottom-0 left-0 h-px bg-lime/60" style={{ width: `${h.pct * 2.5}%` }} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Activity feed */}
        <div className="glass-strong rounded-2xl border border-white/5 p-4">
          <h2 className="mb-3 text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Onchain Activity</h2>
          {teamActivity.length === 0 ? (
            <p className="text-xs text-muted-foreground">No recent activity for {team.code}.</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {teamActivity.map((e) => {
                const meta = eventMeta[e.kind];
                const ago = relativeTime(e.timestamp);
                return (
                  <div key={e.id} className="flex items-center gap-3 rounded-lg border border-white/5 bg-black/20 px-3 py-2">
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.bg}`}>
                      <meta.Icon className={`h-3.5 w-3.5 ${meta.color}`} />
                    </div>
                    <span className="flex-1 truncate text-xs text-white/85">{e.message}</span>
                    <span className={`font-mono text-xs font-bold ${meta.color}`}>{e.value}</span>
                    <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">{ago}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Group context */}
        {group && (
          <div className="glass-strong rounded-2xl border border-white/5 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">
                Group {group.letter} — Rivals
              </h2>
              <Link to="/tournament" className="text-[10px] font-bold uppercase tracking-widest text-lime hover:underline">
                View bracket →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {group.teams.map((t: Team) => {
                const isSelf = t.code === team.code;
                return (
                  <Link
                    key={t.code}
                    to="/tokens/$code"
                    params={{ code: t.code }}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 transition ${
                      isSelf
                        ? "border-lime/50 bg-lime/10"
                        : "border-white/5 bg-black/30 hover:border-lime/30 hover:bg-black/50"
                    }`}
                  >
                    <img src={flagUrl(t.code, 40)} alt="" className="h-4 w-6 rounded-[1px] object-cover" />
                    <span className={`font-mono text-xs font-black ${isSelf ? "text-lime" : "text-white"}`}>
                      {t.code}
                    </span>
                    <span className="ml-auto font-mono text-[10px] text-white/60">
                      ${(t.marketCap / 1000).toFixed(0)}k
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, Icon }: { label: string; value: string; Icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="glass-strong flex items-center gap-3 rounded-xl border border-white/5 px-4 py-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime/10 text-lime">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{label}</span>
        <span className="font-mono text-base font-black">{value}</span>
      </div>
    </div>
  );
}

function Sparkline({ data, down, accent }: { data: number[]; down: boolean; accent: string }) {
  const w = 800;
  const h = 140;
  const pad = 4;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stroke = down ? "var(--fallen)" : "var(--lime)";
  const points = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = pad + (1 - (v - min) / range) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const line = `M ${points.join(" L ")}`;
  const area = `${line} L ${w - pad},${h - pad} L ${pad},${h - pad} Z`;
  const id = `grad-${Math.abs(accent.length)}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-36 w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.35" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/**
 * TradingView Advanced Chart embed.
 * Once a token is listed (e.g. on a DEX or CEX), pass its full TradingView
 * symbol like "BINANCE:BTCUSDT" or "PUMPFUN:ARGSOL" via team.tvSymbol.
 * While no symbol exists, we render the local Sparkline fallback so the
 * layout stays identical and the swap is one-line in survives-data.ts.
 */
function TradingViewChart({ symbol, fallback }: { symbol?: string; fallback: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!symbol || !ref.current) return;
    const container = ref.current;
    container.innerHTML = "";
    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget h-full w-full";
    container.appendChild(widgetDiv);

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.async = true;
    script.type = "text/javascript";
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval: "60",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      backgroundColor: "rgba(10,10,10,1)",
      gridColor: "rgba(255,255,255,0.04)",
      hide_top_toolbar: false,
      hide_legend: false,
      allow_symbol_change: false,
      save_image: false,
      withdateranges: true,
      details: false,
      hotlist: false,
      calendar: false,
      support_host: "https://www.tradingview.com",
    });
    script.onload = () => setReady(true);
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [symbol]);

  if (!symbol) {
    return (
      <div className="relative">
        {fallback}
        <div className="pointer-events-none absolute right-2 top-2 rounded-full border border-white/10 bg-black/60 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-white/50">
          TradingView · pending listing
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-lg">
      <div ref={ref} className="tradingview-widget-container h-full w-full" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 font-mono text-[10px] uppercase tracking-widest text-white/40">
          Loading TradingView…
        </div>
      )}
    </div>
  );
}

const eventMeta: Record<string, { Icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
  absorbed: { Icon: Flame, color: "text-fallen", bg: "bg-fallen/15" },
  whale: { Icon: Coins, color: "text-lime", bg: "bg-lime/15" },
  freeze: { Icon: Snowflake, color: "text-frozen", bg: "bg-frozen/15" },
  fallen: { Icon: Skull, color: "text-fallen", bg: "bg-fallen/15" },
  spike: { Icon: Zap, color: "text-lime", bg: "bg-lime/15" },
  survived: { Icon: Activity, color: "text-lime", bg: "bg-lime/15" },
};

function relativeTime(ts: number) {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}
