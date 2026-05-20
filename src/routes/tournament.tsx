import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { groups, flagUrl } from "@/lib/survives-data";
import { StatsHeader } from "@/components/tournament/StatsHeader";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/tournament")({
  head: () => ({ meta: [{ title: "Tournament — Survives.fun" }] }),
  component: TournamentPage,
});

function TournamentPage() {
  const { t: translate } = useT();
  const statusDot: Record<string, string> = {
    survivor: "bg-lime shadow-[0_0_8px_var(--lime)]",
    active: "bg-lime/60",
    frozen: "bg-frozen",
    fallen: "bg-fallen",
    champion: "bg-lime shadow-[0_0_12px_var(--lime)]",
  };
  return (
    <div
      className="scroll-y h-full w-full overflow-y-auto px-4 pb-6 md:px-8 lg:px-12"
    >
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 py-3">
        {/* Title row */}
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">
              {translate("tournament.title.main")} <span className="gradient-text-lime">{translate("tournament.title.accent")}</span>
            </h1>
            <p className="mt-1 text-xs font-semibold tracking-widest text-muted-foreground">
              {translate("tournament.subtitle")}
            </p>
          </div>
        </div>

        {/* Stats header */}
        <StatsHeader />

        {/* Groups grid */}
        <div>
            <div className="mb-2 flex items-end justify-between">
              <h2 className="font-display text-xl font-black tracking-tight">
                {translate("tournament.group.main")} <span className="gradient-text-lime">{translate("tournament.group.accent")}</span>
              </h2>
              <div className="hidden items-center gap-4 text-[10px] font-bold uppercase tracking-widest md:flex">
                <Legend dot="bg-lime shadow-[0_0_6px_var(--lime)]" label={translate("tournament.legend.survivor")} />
                <Legend dot="bg-lime/60" label={translate("tournament.legend.active")} />
                <Legend dot="bg-frozen" label={translate("tournament.legend.frozen")} />
                <Legend dot="bg-fallen" label={translate("tournament.legend.fallen")} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {groups.map((g, gi) => (
                <motion.div
                  key={g.letter}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: gi * 0.03 }}
                  whileHover={{ y: -3, scale: 1.01 }}
                  className="group relative overflow-hidden rounded-2xl border border-white/5 p-3"
                  style={{
                    background: `linear-gradient(135deg, color-mix(in oklab, ${g.color} 45%, #0a0a0a) 0%, color-mix(in oklab, ${g.color} 18%, #050505) 100%)`,
                    boxShadow: `0 10px 30px -22px ${g.color}`,
                  }}
                >
                  <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                  <div className="mb-2 flex items-start justify-between">
                    <span className="font-display text-3xl font-black leading-none text-white drop-shadow">
                      {g.letter}
                    </span>
                    <span className="text-[9px] font-bold tracking-widest text-white/60">WC2026</span>
                  </div>

                  <div className="space-y-1.5">
                    {g.teams.map((t, ti) => {
                      const dead = t.status === "fallen";
                      return (
                        <Link
                          key={t.code}
                          to="/tokens/$code"
                          params={{ code: t.code }}
                          aria-label={`View ${t.name} token`}
                          className={`group/row relative flex items-center gap-2 overflow-hidden rounded-lg bg-black/30 px-2 py-1.5 backdrop-blur transition duration-200 ${
                            dead
                              ? "opacity-50 hover:opacity-70"
                              : "hover:bg-black/55 hover:ring-1 hover:ring-white/20 hover:brightness-110"
                          }`}
                        >
                          <span className="font-mono text-[10px] text-white/50">{ti + 1}</span>
                          <span className={`h-1.5 w-1.5 rounded-full ${statusDot[t.status]}`} />
                          <img src={flagUrl(t.code, 40)} alt="" className="h-3 w-4 rounded-[1px] object-cover" />
                          <span className={`font-mono text-xs font-bold text-white ${dead ? "line-through" : ""}`}>
                            {t.code}
                          </span>
                          <span className="ml-auto font-mono text-[10px] text-white/80">
                            ${(t.marketCap / 1000).toFixed(1)}k
                          </span>
                          <div className="absolute bottom-0 left-0 h-px w-full overflow-hidden rounded-b-lg bg-white/5">
                            <div className="h-full bg-lime/80" style={{ width: `${t.liquidity}%` }} />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
        </div>
      </div>
    </div>
  );
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-muted-foreground">
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      <span>{label}</span>
    </div>
  );
}
