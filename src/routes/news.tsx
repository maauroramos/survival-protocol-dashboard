import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CalendarDays, Newspaper } from "lucide-react";
import { MatchSchedule } from "@/components/tournament/MatchSchedule";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News & Calendar — Survives.fun" },
      { name: "description", content: "Tournament news, calendar and onchain updates." },
    ],
  }),
  component: NewsPage,
});

const sections = [
  {
    key: "calendar",
    eyebrow: "Schedule",
    title: "CALENDAR",
    copy: "Match dates, kickoff times and host cities for all 104 fixtures will land here.",
    Icon: CalendarDays,
    accent: "lime" as const,
  },
  {
    key: "news",
    eyebrow: "Updates",
    title: "NEWS",
    copy: "Drops, market moves, whale activity and tournament announcements.",
    Icon: Newspaper,
    accent: "purple" as const,
  },
];

function NewsPage() {
  return (
    <div className="scroll-y h-full w-full overflow-y-auto px-4 pb-10 md:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-2"
        >
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-lime">Live feed</p>
          <h1 className="font-display text-4xl font-black uppercase tracking-tight md:text-5xl">
            NEWS &amp; <span className="gradient-text-lime">CALENDAR</span>
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Everything happening around the World Cup 2026 onchain tournament — in one place.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sections.map((s, i) => {
            const Icon = s.Icon;
            const isLime = s.accent === "lime";
            return (
              <motion.div
                key={s.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1 }}
                className={`glass-strong relative overflow-hidden rounded-2xl p-6 ${
                  isLime ? "hover:shadow-[0_14px_40px_-15px_oklch(0.88_0.24_130/0.6)]" : "hover:shadow-[0_14px_40px_-15px_oklch(0.5_0.27_295/0.6)]"
                } transition`}
              >
                <div
                  className={`pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-3xl ${
                    isLime ? "bg-lime/25" : "bg-purple/30"
                  }`}
                />
                <div className="relative flex items-start gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                      isLime
                        ? "border-lime/40 bg-lime/10 text-lime"
                        : "border-purple/40 bg-purple/15 text-purple"
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <p className={`text-[10px] font-black uppercase tracking-[0.25em] ${isLime ? "text-lime" : "text-purple"}`}>
                      {s.eyebrow}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-black uppercase tracking-tight">
                      {s.title}
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">{s.copy}</p>
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/40 px-3 py-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-70 ${isLime ? "bg-lime" : "bg-purple"}`} />
                        <span className={`relative inline-flex h-2 w-2 rounded-full ${isLime ? "bg-lime" : "bg-purple"}`} />
                      </span>
                      <span className="font-mono text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        Coming soon
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col gap-3"
        >
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-black uppercase tracking-tight">
              UPCOMING <span className="gradient-text-lime">MATCHES</span>
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Live schedule
            </p>
          </div>
          <MatchSchedule />
        </motion.div>

        <Link
          to="/"
          className="self-start text-xs font-black uppercase tracking-widest text-lime hover:underline"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  );
}
