import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { allTeams, flagUrl, type TokenStatus } from "@/lib/survives-data";
import { TrendingDown, TrendingUp, Crown, Skull, Snowflake, Activity, Trophy } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";

export const Route = createFileRoute("/tokens")({
  head: () => ({ meta: [{ title: "Leaderboard — Survives.fun" }] }),
  component: TokensPage,
});

const filters: { k: TokenStatus | "all"; label: string }[] = [
  { k: "all", label: "All" },
  { k: "survivor", label: "Survivors" },
  { k: "active", label: "Active" },
  { k: "frozen", label: "Frozen" },
  { k: "fallen", label: "Fallen" },
];

const events = [
  { k: "wc26", label: "World Cup 26", Icon: Trophy, live: true },
] as const;
type EventKey = typeof events[number]["k"];

type SortKey = "mc" | "change" | "liq" | "hld";

function fmtMc(mc: number) {
  if (mc >= 1_000_000) return `$${(mc / 1_000_000).toFixed(2)}M`;
  if (mc >= 1_000) return `$${(mc / 1_000).toFixed(0)}k`;
  return `$${mc.toFixed(0)}`;
}

const statusMeta: Record<TokenStatus, { color: string; Icon: React.ComponentType<{ className?: string }> }> = {
  survivor: { color: "text-lime", Icon: Crown },
  active: { color: "text-foreground", Icon: Activity },
  frozen: { color: "text-frozen", Icon: Snowflake },
  fallen: { color: "text-fallen", Icon: Skull },
  champion: { color: "text-lime", Icon: Crown },
};

function SortBtn({
  active,
  dir,
  onClick,
  label,
}: {
  active: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 transition ${active ? "text-lime" : "text-muted-foreground hover:text-foreground"}`}
    >
      {label}
      <span className="text-[8px]">{active ? (dir === "desc" ? "▼" : "▲") : "·"}</span>
    </button>
  );
}

function TokensPage() {
  const [f, setF] = useState<TokenStatus | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("mc");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [event, setEvent] = useState<EventKey>("wc26");

  const rows = useMemo(() => {
    const base = f === "all" ? allTeams : allTeams.filter((t) => t.status === f);
    const sorted = [...base].sort((a, b) => {
      const dir = sortDir === "desc" ? -1 : 1;
      switch (sortKey) {
        case "mc": return (a.marketCap - b.marketCap) * dir;
        case "change": return (a.change24h - b.change24h) * dir;
        case "liq": return (a.liquidity - b.liquidity) * dir;
        case "hld": return (a.holders - b.holders) * dir;
      }
    });
    return sorted;
  }, [f, sortKey, sortDir]);

  const toggle = (k: SortKey) => {
    if (k === sortKey) setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    else { setSortKey(k); setSortDir("desc"); }
  };

  // top 3 highlight by current sort
  const topCodes = new Set(rows.slice(0, 3).map((t) => t.code));

  return (
    <div className="h-full w-full px-4 pb-4 md:px-8 lg:px-12">
      <div className="mx-auto flex h-full max-w-[1400px] flex-col">
        {/* event category tabs */}
        <div className="mb-3 flex flex-wrap gap-2">
          {events.map((e) => {
            const active = event === e.k;
            return (
              <button
                key={e.k}
                onClick={() => setEvent(e.k)}
                className={`group relative flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold uppercase tracking-widest transition ${
                  active
                    ? "border-lime/60 bg-lime/10 text-lime glow-lime"
                    : "border-border/60 bg-background/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                <e.Icon className="h-3.5 w-3.5" />
                {e.label}
                <span className="flex items-center gap-1 rounded-full bg-lime/20 px-1.5 py-0.5 text-[8px] tracking-[0.2em] text-lime">
                  <span className="h-1 w-1 animate-pulse rounded-full bg-lime" />
                  LIVE
                </span>
              </button>
            );
          })}
        </div>

        {/* header */}
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.4em] text-lime">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-lime" />
              LIVE LEADERBOARD
            </div>
            <h1 className="mt-1 font-display text-3xl font-black tracking-tight md:text-5xl">
              SURVIVAL <span className="gradient-text-lime">RANKING</span>
            </h1>
            <p className="mt-1 text-xs font-semibold tracking-widest text-muted-foreground">
              48 NATIONS · RANKED BY {sortKey === "mc" ? "MARKET CAP" : sortKey === "change" ? "24H CHANGE" : sortKey === "liq" ? "LIQUIDITY" : "HOLDERS"}
            </p>
          </div>
          <div className="flex gap-1 rounded-full border border-border/60 bg-background/40 p-1 backdrop-blur">
            {filters.map((it) => (
              <button
                key={it.k}
                onClick={() => setF(it.k)}
                className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest transition ${
                  f === it.k ? "bg-lime text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {it.label}
              </button>
            ))}
          </div>
        </div>

        {/* table */}
        <div className="glass-strong relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-lime/15">
          {/* header row */}
          <div className="grid shrink-0 grid-cols-[56px_minmax(180px,1.6fr)_1fr_1fr_1.4fr_1fr_110px] items-center gap-3 border-b border-lime/15 bg-background/40 px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <div className="text-center">#</div>
            <div>Nation</div>
            <SortBtn active={sortKey === "mc"} dir={sortDir} onClick={() => toggle("mc")} label="Market Cap" />
            <SortBtn active={sortKey === "change"} dir={sortDir} onClick={() => toggle("change")} label="24h" />
            <div>Liquidity <SortBtn active={sortKey === "liq"} dir={sortDir} onClick={() => toggle("liq")} label="" /></div>
            <SortBtn active={sortKey === "hld"} dir={sortDir} onClick={() => toggle("hld")} label="Holders" />
            <div className="text-right">Status</div>
          </div>

          {/* rows */}
          <div className="scroll-y flex-1 overflow-auto">
            {rows.map((t, i) => {
              const rank = i + 1;
              const down = t.change24h < 0;
              const isTop = rank <= 3;
              const meta = statusMeta[t.status];
              return (
                <motion.div
                  key={t.code}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i, 24) * 0.015 }}
                  className={`group relative border-b border-white/5 transition ${
                    t.status === "fallen" ? "opacity-55" : ""
                  } ${isTop ? "bg-lime/[0.03]" : ""}`}
                >
                  <Link
                    to="/tokens/$code"
                    params={{ code: t.code }}
                    aria-label={`View ${t.name} token`}
                    className="grid grid-cols-[56px_minmax(180px,1.6fr)_1fr_1fr_1.4fr_1fr_110px] items-center gap-3 px-4 py-2.5 transition duration-200 hover:bg-lime/[0.06] hover:brightness-110"
                  >
                  {/* rank */}
                  <div className="flex items-center justify-center">
                    {rank === 1 ? (
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-lime/15 ring-1 ring-lime/50">
                        <Crown className="h-3.5 w-3.5 text-lime" />
                      </div>
                    ) : (
                      <span
                        className={`font-mono text-sm font-black tracking-tight ${
                          rank === 2 ? "text-foreground" : rank === 3 ? "text-foreground/80" : "text-muted-foreground"
                        }`}
                      >
                        {String(rank).padStart(2, "0")}
                      </span>
                    )}
                  </div>

                  {/* nation */}
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={flagUrl(t.code, 80)}
                      alt={t.code}
                      loading="lazy"
                      className="h-7 w-10 shrink-0 rounded-sm object-cover ring-1 ring-white/15"
                    />
                    <div className="min-w-0">
                      <div className="font-mono text-sm font-black leading-tight">{t.code}</div>
                      <div className="truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                        {t.name}
                      </div>
                    </div>
                  </div>

                  {/* mc */}
                  <div className="font-mono text-sm font-bold">{fmtMc(t.marketCap)}</div>

                  {/* 24h */}
                  <div className={`flex items-center gap-1 font-mono text-xs font-bold ${down ? "text-fallen" : "text-lime"}`}>
                    {down ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                    {t.change24h > 0 ? "+" : ""}
                    {t.change24h}%
                  </div>

                  {/* liquidity bar */}
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                      <div
                        className={`h-full ${down ? "bg-fallen" : "bg-lime"}`}
                        style={{ width: `${t.liquidity}%` }}
                      />
                    </div>
                    <span className="w-9 text-right font-mono text-[10px] text-muted-foreground">{t.liquidity}%</span>
                  </div>

                  {/* holders */}
                  <div className="font-mono text-xs">{(t.holders / 1000).toFixed(1)}k</div>

                  {/* status */}
                  <div className="flex items-center justify-end">
                    <StatusBadge status={t.status} size="sm" />
                  </div>

                  {isTop && (
                    <span className="pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-lime/70 shadow-[0_0_8px_oklch(0.88_0.24_130/0.8)]" />
                  )}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
