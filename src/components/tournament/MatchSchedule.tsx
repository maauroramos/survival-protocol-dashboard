import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { matches, flagUrl, allTeams } from "@/lib/survives-data";
import { Clock, MapPin } from "lucide-react";

type Filter = "today" | "week" | "all";

const DAY = 24 * 3600 * 1000;

function fmtCountdown(target: number) {
  const diff = Math.max(0, target - Date.now());
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff / 60000) % 60);
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  if (h >= 1) return `${h}h ${m}m`;
  return `${m}m`;
}

export function MatchSchedule() {
  const [filter, setFilter] = useState<Filter>("week");
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const list = useMemo(() => {
    const now = Date.now();
    return matches.filter((m) => {
      if (filter === "today") return m.kickoff - now < DAY;
      if (filter === "week") return m.kickoff - now < 7 * DAY;
      return true;
    });
  }, [filter]);

  const findTeam = (code: string) => allTeams.find((t) => t.code === code);

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/10 backdrop-blur"
      style={{
        background:
          "linear-gradient(135deg, rgba(16,38,168,0.35) 0%, rgba(5,11,58,0.85) 100%)",
        boxShadow: "0 0 24px rgba(36,76,255,0.18), 0 14px 40px -20px rgba(36,76,255,0.6)",
      }}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold tracking-widest text-white">● UPCOMING MATCHES</span>
          <span className="font-mono text-[10px] text-white/60">{list.length}</span>
        </div>
        <div className="flex gap-1 rounded-full border border-white/10 bg-black/40 p-0.5">
          {(["today", "week", "all"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition ${
                filter === f ? "bg-white text-black" : "text-white/60 hover:text-white"
              }`}
            >
              {f === "today" ? "Today" : f === "week" ? "This Week" : "All"}
            </button>
          ))}
        </div>
      </div>

      <div className="scroll-y flex gap-2 overflow-x-auto p-3">
        {list.map((m, i) => {
          const home = findTeam(m.home);
          const away = findTeam(m.away);
          const homeMc = home?.marketCap ?? 0;
          const awayMc = away?.marketCap ?? 0;
          const total = homeMc + awayMc || 1;
          const homeRatio = (homeMc / total) * 100;
          // pick palette color based on countdown
          const diff = m.kickoff - Date.now();
          const palette =
            diff < DAY
              ? { main: "#FF7A00", dark: "#3D1800" }
              : diff < 3 * DAY
              ? { main: "#9B00FF", dark: "#21003D" }
              : { main: "#00BFA6", dark: "#002E2A" };
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ y: -2 }}
              className="group relative w-[230px] shrink-0 overflow-hidden rounded-xl border border-white/10 p-3 transition-shadow duration-200"
              style={{
                background: `linear-gradient(135deg, ${palette.main}d9 0%, ${palette.dark}f2 100%)`,
                boxShadow: `0 0 18px ${palette.main}33, 0 14px 30px -18px ${palette.main}`,
              }}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-[9px] font-black text-white ring-1 ring-white/10">
                  GROUP {m.group}
                </span>
                <span className="flex items-center gap-1 font-mono text-[10px] text-white/80">
                  <Clock className="h-3 w-3" /> {fmtCountdown(m.kickoff)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-1 items-center gap-2">
                  <img src={flagUrl(m.home, 80)} alt={m.home} className="h-5 w-7 rounded-sm object-cover" />
                  <span className="font-mono text-sm font-black text-white">{m.home}</span>
                </div>
                <span className="font-mono text-[10px] text-white/60">VS</span>
                <div className="flex flex-1 items-center justify-end gap-2">
                  <span className="font-mono text-sm font-black text-white">{m.away}</span>
                  <img src={flagUrl(m.away, 80)} alt={m.away} className="h-5 w-7 rounded-sm object-cover" />
                </div>
              </div>

              {/* mc ratio bar */}
              <div className="mt-3">
                <div className="flex h-1.5 overflow-hidden rounded-full bg-black/40">
                  <div className="h-full bg-white/90" style={{ width: `${homeRatio}%` }} />
                  <div className="h-full bg-white/30" style={{ width: `${100 - homeRatio}%` }} />
                </div>
                <div className="mt-1 flex justify-between font-mono text-[9px] text-white/70">
                  <span>${(homeMc / 1000).toFixed(1)}k</span>
                  <span>${(awayMc / 1000).toFixed(1)}k</span>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-1 text-[9px] text-white/70">
                <MapPin className="h-2.5 w-2.5" />
                <span className="truncate">{m.venue}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
