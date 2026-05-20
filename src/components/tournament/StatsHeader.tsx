import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { allTeams, matches } from "@/lib/survives-data";
import { Activity, Skull, Timer, TrendingUp } from "lucide-react";
import { useT } from "@/lib/i18n";

function useNextKickoff() {
  const next = matches.filter((m) => m.status === "upcoming").sort((a, b) => a.kickoff - b.kickoff)[0];
  const [left, setLeft] = useState("");
  useEffect(() => {
    if (!next) return;
    const tick = () => {
      const diff = Math.max(0, next.kickoff - Date.now());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff / 60000) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setLeft(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [next]);
  return { next, left };
}

export function StatsHeader() {
  const { t } = useT();
  const totalMc = allTeams.reduce((sum, t) => sum + t.marketCap, 0);
  const survivors = allTeams.filter((t) => t.status === "survivor" || t.status === "active").length;
  const fallen = allTeams.filter((t) => t.status === "fallen").length;
  const { next, left } = useNextKickoff();

  const stats = [
    {
      label: t("stats.totalMarketCap"),
      value: `$${(totalMc / 1_000_000).toFixed(2)}M`,
      icon: TrendingUp,
      accent: "text-white",
      color: "#00C853",
      colorDark: "#003B1F",
    },
    {
      label: t("stats.survivorsAlive"),
      value: `${survivors}/48`,
      icon: Activity,
      accent: "text-white",
      color: "#00BFA6",
      colorDark: "#002E2A",
    },
    {
      label: t("stats.fallen"),
      value: String(fallen),
      icon: Skull,
      accent: "text-white",
      color: "#E5092F",
      colorDark: "#3A000B",
    },
    {
      label: t("stats.nextKickoff"),
      value: next ? left : "—",
      sub: next ? `${next.home} vs ${next.away}` : undefined,
      icon: Timer,
      accent: "text-white",
      color: "#244CFF",
      colorDark: "#050B3A",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
      {stats.map((s, i) => {
        const Icon = s.icon;
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -2 }}
            className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-white/10 px-3 py-2.5 backdrop-blur transition-shadow duration-200"
            style={{
              background: `linear-gradient(135deg, ${s.color}f0 0%, ${s.colorDark}f0 100%)`,
              boxShadow: `0 0 24px ${s.color}40, 0 14px 40px -20px ${s.color}`,
            }}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-black/30 ring-1 ring-white/10">
              <Icon className={`h-4 w-4 ${s.accent}`} />
            </div>
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="text-[9px] font-bold tracking-widest text-white/70">{s.label}</span>
              <span className={`font-mono text-lg font-black tabular-nums ${s.accent}`}>{s.value}</span>
              {s.sub && <span className="text-[9px] font-bold tracking-wider text-white/60">{s.sub}</span>}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
