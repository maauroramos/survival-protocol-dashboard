import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wallet, TrendingUp, TrendingDown, Star, StarOff, Bell, Copy, ExternalLink, Trash2, PieChart as PieIcon, Activity } from "lucide-react";
import { allTeams, flagUrl, type Team } from "@/lib/survives-data";
import { StatusBadge } from "@/components/StatusBadge";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/portfolio")({
  head: () => ({ meta: [{ title: "Portfolio — Survives.fun" }] }),
  component: PortfolioPage,
});

type Holding = {
  code: string;
  amount: number;     // tokens held
  avgEntry: number;   // avg buy price
};
type Activity = {
  ts: number;
  kind: "buy" | "sell" | "watch" | "alert";
  code: string;
  amount?: number;
  price?: number;
};

// Deterministic hash from a string -> [0,1)
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

function genMockPortfolio(addr: string): Holding[] {
  // Pick 5-7 deterministic teams based on address
  const count = 5 + Math.floor(hash(addr + "_n") * 3);
  const picks = new Set<string>();
  let i = 0;
  while (picks.size < count && i < 200) {
    const idx = Math.floor(hash(addr + i) * allTeams.length);
    const t = allTeams[idx];
    if (t && t.status !== "fallen") picks.add(t.code);
    i++;
  }
  return [...picks].map((code, k) => {
    const t = allTeams.find((x) => x.code === code)!;
    const amount = +(50 + hash(addr + code + "a") * 4500).toFixed(2);
    const avgEntry = +(t.price * (0.6 + hash(addr + code + "e") * 0.7)).toFixed(5);
    return { code, amount, avgEntry };
  });
}

const fmtUsd = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` :
  n >= 1_000     ? `$${(n / 1_000).toFixed(2)}k` :
                    `$${n.toFixed(2)}`;

const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

function PortfolioPage() {
  const { t } = useT();
  const [addr, setAddr] = useState<string | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [tab, setTab] = useState<"holdings" | "watchlist" | "activity">("holdings");

  // Read wallet from localStorage and listen for changes
  useEffect(() => {
    const a = localStorage.getItem("survives:wallet");
    setAddr(a);
    const onStorage = (e: StorageEvent) => {
      if (e.key === "survives:wallet") setAddr(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Hydrate per-address state
  useEffect(() => {
    if (!addr) {
      setHoldings([]); setWatchlist([]); setActivity([]);
      return;
    }
    const hKey = `survives:holdings:${addr}`;
    const wKey = `survives:watchlist:${addr}`;
    const aKey = `survives:activity:${addr}`;
    const h = localStorage.getItem(hKey);
    if (h) {
      setHoldings(JSON.parse(h));
    } else {
      const seeded = genMockPortfolio(addr);
      setHoldings(seeded);
      localStorage.setItem(hKey, JSON.stringify(seeded));
    }
    setWatchlist(JSON.parse(localStorage.getItem(wKey) ?? "[]"));
    setActivity(JSON.parse(localStorage.getItem(aKey) ?? "[]"));
  }, [addr]);

  // Persist
  useEffect(() => {
    if (!addr) return;
    localStorage.setItem(`survives:holdings:${addr}`, JSON.stringify(holdings));
  }, [addr, holdings]);
  useEffect(() => {
    if (!addr) return;
    localStorage.setItem(`survives:watchlist:${addr}`, JSON.stringify(watchlist));
  }, [addr, watchlist]);
  useEffect(() => {
    if (!addr) return;
    localStorage.setItem(`survives:activity:${addr}`, JSON.stringify(activity.slice(0, 50)));
  }, [addr, activity]);

  const rows = useMemo(() => {
    return holdings
      .map((h) => {
        const t = allTeams.find((x) => x.code === h.code);
        if (!t) return null;
        const value = h.amount * t.price;
        const cost  = h.amount * h.avgEntry;
        const pnl   = value - cost;
        const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
        return { team: t, ...h, value, cost, pnl, pnlPct };
      })
      .filter(Boolean) as Array<{ team: Team; code: string; amount: number; avgEntry: number; value: number; cost: number; pnl: number; pnlPct: number }>;
  }, [holdings]);

  const totalValue = rows.reduce((s, r) => s + r.value, 0);
  const totalCost  = rows.reduce((s, r) => s + r.cost, 0);
  const totalPnl   = totalValue - totalCost;
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
  const alive = rows.filter((r) => r.team.status !== "fallen" && r.team.status !== "frozen").length;

  const sortedBySize = [...rows].sort((a, b) => b.value - a.value);

  const pushActivity = (a: Omit<Activity, "ts">) =>
    setActivity((prev) => [{ ts: Date.now(), ...a }, ...prev].slice(0, 50));

  const buyMore = (code: string) => {
    const t = allTeams.find((x) => x.code === code);
    if (!t) return;
    const add = 50 + Math.floor(Math.random() * 250);
    setHoldings((prev) => {
      const ix = prev.findIndex((p) => p.code === code);
      if (ix === -1) return [...prev, { code, amount: add, avgEntry: t.price }];
      const cur = prev[ix];
      const newAmt = cur.amount + add;
      const newAvg = (cur.amount * cur.avgEntry + add * t.price) / newAmt;
      const copy = [...prev]; copy[ix] = { code, amount: newAmt, avgEntry: +newAvg.toFixed(5) };
      return copy;
    });
    pushActivity({ kind: "buy", code, amount: add, price: t.price });
  };

  const sellAll = (code: string) => {
    const t = allTeams.find((x) => x.code === code);
    const h = holdings.find((x) => x.code === code);
    if (!t || !h) return;
    setHoldings((prev) => prev.filter((p) => p.code !== code));
    pushActivity({ kind: "sell", code, amount: h.amount, price: t.price });
  };

  const toggleWatch = (code: string) => {
    setWatchlist((prev) => {
      const has = prev.includes(code);
      if (has) return prev.filter((c) => c !== code);
      pushActivity({ kind: "watch", code });
      return [code, ...prev];
    });
  };

  const copy = () => addr && navigator.clipboard.writeText(addr).catch(() => {});

  const disconnect = () => {
    localStorage.removeItem("survives:wallet");
    window.dispatchEvent(new StorageEvent("storage", { key: "survives:wallet", newValue: null }));
    setAddr(null);
  };

  // ----- not-connected state -----
  if (!addr) {
    return (
      <div className="h-full w-full px-4 pb-6 md:px-8 lg:px-12">
        <div className="mx-auto flex h-full max-w-[1400px] flex-col items-center justify-center text-center">
          <div className="relative mb-6">
            <div className="absolute inset-0 rounded-full bg-lime/20 blur-2xl" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-lime/40 bg-lime/10">
              <Wallet className="h-8 w-8 text-lime" />
            </div>
          </div>
          <div className="text-[10px] font-bold tracking-[0.4em] text-lime">{t("portfolio.connect.kicker")}</div>
          <h1 className="mt-2 font-display text-4xl font-black tracking-tight md:text-5xl">
            {t("portfolio.connect.title")} <span className="gradient-text-lime">{t("portfolio.connect.titleAccent")}</span>
          </h1>
          <p className="mt-3 max-w-md text-sm text-muted-foreground">
            {t("portfolio.connect.desc")}
          </p>
          <p className="mt-6 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {t("portfolio.connect.hint.prefix")} <span className="text-lime">{t("topbar.connect")}</span> {t("portfolio.connect.hint.suffix")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="scroll-y h-full w-full overflow-y-auto px-4 pb-8 md:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 py-3">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.4em] text-lime">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-lime" />
              {t("portfolio.kicker")}
            </div>
            <h1 className="mt-1 font-display text-3xl font-black tracking-tight md:text-5xl">
              {t("portfolio.title.bag")} <span className="gradient-text-lime">{t("portfolio.title.bagAccent")}</span>
            </h1>
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-mono">{short(addr)}</span>
              <button onClick={copy} className="rounded p-1 transition hover:bg-lime/10 hover:text-foreground" title={t("portfolio.action.copy")}>
                <Copy className="h-3 w-3" />
              </button>
              <button onClick={disconnect} className="rounded p-1 transition hover:bg-fallen/10 hover:text-fallen" title={t("portfolio.action.disconnect")}>
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          <StatCard label={t("portfolio.stat.netWorth")} value={fmtUsd(totalValue)} accent="lime" />
          <StatCard
            label={t("portfolio.stat.pnl")}
            value={`${totalPnl >= 0 ? "+" : ""}${fmtUsd(totalPnl)}`}
            sub={`${totalPnlPct >= 0 ? "+" : ""}${totalPnlPct.toFixed(2)}%`}
            accent={totalPnl >= 0 ? "lime" : "fallen"}
          />
          <StatCard label={t("portfolio.stat.positions")} value={String(rows.length)} sub={`${alive} ${t("portfolio.stat.alive")}`} accent="frozen" />
          <StatCard label={t("portfolio.stat.watchlist")} value={String(watchlist.length)} sub={t("portfolio.stat.tracked")} accent="purple" />
        </div>

        {/* Allocation bar */}
        {rows.length > 0 && (
          <div className="glass-strong rounded-2xl border border-lime/15 p-4">
            <div className="mb-3 flex items-center gap-2">
              <PieIcon className="h-3.5 w-3.5 text-lime" />
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">{t("portfolio.allocation")}</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/5">
              {sortedBySize.map((r, i) => {
                const pct = totalValue > 0 ? (r.value / totalValue) * 100 : 0;
                const hue = (i * 47) % 360;
                return (
                  <div
                    key={r.code}
                    title={`${r.code} · ${pct.toFixed(1)}%`}
                    style={{
                      width: `${pct}%`,
                      background: `oklch(0.78 0.16 ${hue})`,
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-mono">
              {sortedBySize.slice(0, 6).map((r, i) => {
                const hue = (i * 47) % 360;
                const pct = totalValue > 0 ? (r.value / totalValue) * 100 : 0;
                return (
                  <div key={r.code} className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="h-2 w-2 rounded-sm" style={{ background: `oklch(0.78 0.16 ${hue})` }} />
                    <span className="font-bold text-foreground">{r.code}</span>
                    <span>{pct.toFixed(1)}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 rounded-full border border-border/60 bg-background/40 p-1 backdrop-blur self-start">
          {(["holdings", "watchlist", "activity"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest transition ${
                tab === k ? "bg-lime text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t(`portfolio.tab.${k}`)}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {tab === "holdings" && (
            <motion.div key="holdings" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-strong overflow-hidden rounded-2xl border border-lime/15">
              <div className="grid grid-cols-[minmax(160px,1.4fr)_1fr_1fr_1fr_1fr_120px] items-center gap-3 border-b border-lime/15 bg-background/40 px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <div>{t("portfolio.col.nation")}</div>
                <div>{t("portfolio.col.amount")}</div>
                <div>{t("portfolio.col.avgEntry")}</div>
                <div>{t("portfolio.col.price")}</div>
                <div>{t("portfolio.col.valuePnl")}</div>
                <div className="text-right">{t("portfolio.col.actions")}</div>
              </div>
              {rows.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                  {t("portfolio.empty.bag.prefix")} <Link to="/tokens" className="text-lime underline">{t("portfolio.empty.bag.linkText")}</Link> {t("portfolio.empty.bag.suffix")}
                </div>
              ) : (
                rows.map((r) => (
                  <div key={r.code} className="grid grid-cols-[minmax(160px,1.4fr)_1fr_1fr_1fr_1fr_120px] items-center gap-3 border-b border-white/5 px-4 py-2.5 transition hover:bg-lime/[0.04]">
                    <Link to="/tokens/$code" params={{ code: r.code }} className="flex min-w-0 items-center gap-3">
                      <img src={flagUrl(r.code, 80)} alt="" className="h-7 w-10 rounded-sm object-cover ring-1 ring-white/15" />
                      <div className="min-w-0">
                        <div className="font-mono text-sm font-black">{r.code}</div>
                        <div className="truncate text-[10px] uppercase tracking-wider text-muted-foreground">{r.team.name}</div>
                      </div>
                      <StatusBadge status={r.team.status} size="xs" className="ml-2" />
                    </Link>
                    <div className="font-mono text-xs">{r.amount.toLocaleString()}</div>
                    <div className="font-mono text-xs text-muted-foreground">${r.avgEntry.toFixed(5)}</div>
                    <div className="font-mono text-xs">${r.team.price.toFixed(5)}</div>
                    <div className="flex flex-col">
                      <span className="font-mono text-sm font-bold">{fmtUsd(r.value)}</span>
                      <span className={`flex items-center gap-1 font-mono text-[10px] font-bold ${r.pnl >= 0 ? "text-lime" : "text-fallen"}`}>
                        {r.pnl >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {r.pnl >= 0 ? "+" : ""}{r.pnlPct.toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => buyMore(r.code)} className="rounded-full bg-lime/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-lime transition hover:bg-lime/25">
                        {t("portfolio.action.buy")}
                      </button>
                      <button onClick={() => sellAll(r.code)} className="rounded-full bg-fallen/15 px-2 py-1 text-fallen transition hover:bg-fallen/25" title={t("portfolio.action.sellAll")}>
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {tab === "watchlist" && (
            <motion.div key="watch" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-strong overflow-hidden rounded-2xl border border-lime/15">
              <div className="flex flex-wrap gap-2 border-b border-lime/15 bg-background/40 px-4 py-3">
                {allTeams.slice(0, 12).map((t) => {
                  const watched = watchlist.includes(t.code);
                  return (
                    <button
                      key={t.code}
                      onClick={() => toggleWatch(t.code)}
                      className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest transition ${
                        watched ? "border-lime/50 bg-lime/15 text-lime" : "border-border/60 bg-background/40 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {watched ? <Star className="h-3 w-3 fill-current" /> : <StarOff className="h-3 w-3" />}
                      {t.code}
                    </button>
                  );
                })}
              </div>
              {watchlist.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                  {t("portfolio.empty.watchlist")}
                </div>
              ) : (
                watchlist.map((code) => {
                  const team = allTeams.find((x) => x.code === code);
                  if (!team) return null;
                  const up = team.change24h >= 0;
                  return (
                    <div key={code} className="flex items-center gap-3 border-b border-white/5 px-4 py-2.5 transition hover:bg-lime/[0.04]">
                      <img src={flagUrl(code, 80)} alt="" className="h-7 w-10 rounded-sm object-cover ring-1 ring-white/15" />
                      <div className="flex-1 min-w-0">
                        <div className="font-mono text-sm font-black">{team.code}</div>
                        <div className="truncate text-[10px] uppercase tracking-wider text-muted-foreground">{team.name}</div>
                      </div>
                      <StatusBadge status={team.status} size="xs" />
                      <span className={`flex items-center gap-1 font-mono text-xs font-bold ${up ? "text-lime" : "text-fallen"}`}>
                        {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {up ? "+" : ""}{team.change24h}%
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">${team.price.toFixed(5)}</span>
                      <button
                        onClick={() => pushActivity({ kind: "alert", code })}
                        className="rounded-full bg-purple/20 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-foreground transition hover:bg-purple/30"
                        title={t("portfolio.action.alert")}
                      >
                        <Bell className="inline h-3 w-3" />
                      </button>
                      <button
                        onClick={() => toggleWatch(code)}
                        className="rounded-full p-1 text-muted-foreground hover:text-fallen"
                        title={t("portfolio.action.remove")}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })
              )}
            </motion.div>
          )}

          {tab === "activity" && (
            <motion.div key="act" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-strong overflow-hidden rounded-2xl border border-lime/15">
              <div className="flex items-center gap-2 border-b border-lime/15 bg-background/40 px-4 py-2.5">
                <Activity className="h-3.5 w-3.5 text-lime" />
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">{t("portfolio.activity.recent")}</span>
              </div>
              {activity.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-muted-foreground">{t("portfolio.empty.activity")}</div>
              ) : (
                activity.map((a, i) => {
                  const team = allTeams.find((x) => x.code === a.code);
                  const color =
                    a.kind === "buy" ? "text-lime" :
                    a.kind === "sell" ? "text-fallen" :
                    a.kind === "watch" ? "text-purple-300" : "text-frozen";
                  return (
                    <div key={i} className="flex items-center gap-3 border-b border-white/5 px-4 py-2 text-xs">
                      <span className="font-mono text-[10px] text-muted-foreground w-20">
                        {new Date(a.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <span className={`font-bold uppercase tracking-widest text-[10px] w-14 ${color}`}>{t(`portfolio.activity.${a.kind}`)}</span>
                      {team && <img src={flagUrl(a.code, 40)} alt="" className="h-3 w-[18px] rounded-sm object-cover ring-1 ring-white/15" />}
                      <span className="font-mono font-bold">{a.code}</span>
                      {a.amount !== undefined && <span className="text-muted-foreground">× {a.amount}</span>}
                      {a.price !== undefined && <span className="ml-auto font-mono text-muted-foreground">@ ${a.price.toFixed(5)}</span>}
                    </div>
                  );
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent: "lime" | "fallen" | "frozen" | "purple" }) {
  const ring =
    accent === "lime"   ? "border-lime/25" :
    accent === "fallen" ? "border-fallen/30" :
    accent === "frozen" ? "border-frozen/25" : "border-purple/30";
  const valueClass =
    accent === "lime"   ? "text-lime" :
    accent === "fallen" ? "text-fallen" :
    accent === "frozen" ? "text-frozen" : "text-foreground";
  return (
    <div className={`glass rounded-2xl border ${ring} px-4 py-3`}>
      <div className="text-[9px] font-bold uppercase tracking-[0.3em] text-muted-foreground">{label}</div>
      <div className={`mt-1 font-mono text-xl font-black tracking-tight ${valueClass}`}>{value}</div>
      {sub && <div className="text-[10px] font-mono text-muted-foreground">{sub}</div>}
    </div>
  );
}