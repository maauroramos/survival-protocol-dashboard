import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Search, ArrowRight, Flag } from "lucide-react";
import { useEffect, useState } from "react";
import skeletonImg from "@/assets/skeleton-trophy.png";
import welcomeBubble from "@/assets/mascot/welcome-bubble.png";
import calendarioCard from "@/assets/mascot/calendario-card.png";
import noticiasCard from "@/assets/mascot/noticias-card.png";
import skeletonRunner from "@/assets/mascot/skeleton-runner.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Survives.fun — 48 Enter. One Survives." },
      { name: "description", content: "The Home of Survival Tokens. World Cup 2026 onchain." },
    ],
  }),
  component: Index,
});

const stats = [
  { v: "48", l: "NATIONS" },
  { v: "12", l: "GROUPS" },
  { v: "104", l: "MATCHES" },
  { v: "16", l: "HOST CITIES" },
  { v: "1", l: "SURVIVOR" },
];

const hosts = [
  { code: "us", name: "USA", cities: "1 HOST CITY" },
  { code: "ca", name: "CANADA", cities: "2 HOST CITIES" },
  { code: "mx", name: "MEXICO", cities: "3 HOST CITIES" },
];

const TARGET = new Date("2026-06-11T20:00:00Z").getTime();
function useTimeLeft() {
  const [t, setT] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, TARGET - Date.now());
      setT({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

function Index() {
  const t = useTimeLeft();
  const cdItems = [
    { v: String(t.days).padStart(2, "0"), l: "DAYS" },
    { v: String(t.hours).padStart(2, "0"), l: "HRS" },
    { v: String(t.minutes).padStart(2, "0"), l: "MIN" },
    { v: String(t.seconds).padStart(2, "0"), l: "SEC" },
  ];
  return (
    <div className="relative h-full w-full overflow-y-auto px-4 md:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-4 py-6">
        {/* Hero panel — site palette */}
        <div
          className="relative overflow-hidden rounded-3xl border border-border/60 shadow-[var(--shadow-card)]"
          style={{
            background:
              "radial-gradient(ellipse at top right, oklch(0.28 0.08 290 / 0.55) 0%, oklch(0.16 0.05 285) 45%, oklch(0.12 0.03 280) 100%)",
          }}
        >
          {/* subtle dot texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.10] mix-blend-screen"
            style={{
              backgroundImage:
                "radial-gradient(circle at 30% 40%, oklch(0.88 0.24 130 / 0.5) 1px, transparent 1.5px), radial-gradient(circle at 70% 60%, oklch(0.5 0.27 295 / 0.4) 1px, transparent 1.5px)",
              backgroundSize: "10px 10px, 13px 13px",
            }}
          />
          {/* lime sun top-right */}
          <div className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-lime/75 blur-[2px]" />
          {/* muted purple glow bottom-left */}
          <div className="pointer-events-none absolute -bottom-40 -left-32 h-[420px] w-[420px] rounded-full bg-purple/15 blur-3xl" />
          {/* subtle deep wash bottom-right */}
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-[300px] w-[300px] rounded-full bg-[oklch(0.3_0.08_290/0.25)] blur-3xl" />
          {/* scanlines overlay */}
          <div className="scanlines pointer-events-none absolute inset-0" />

          <div className="relative grid grid-cols-1 gap-6 p-6 md:p-8 lg:grid-cols-[1.5fr_1fr] lg:p-10">
            {/* LEFT */}
            <div className="flex flex-col">
              {/* live pill */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex w-fit items-center gap-2 rounded-full bg-lime px-3 py-1 text-[10px] font-black uppercase tracking-widest text-primary-foreground"
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-destructive" />
                </span>
                LIVE · GENESIS EVENT
              </motion.div>

              {/* title */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="mt-4 font-display text-[clamp(3.5rem,9vw,8rem)] font-black uppercase leading-[0.85] tracking-tighter text-foreground drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
              >
                <span className="block">WORLD</span>
                <span className="block">
                  CUP <span className="text-lime text-glow-lime">26</span>
                </span>
              </motion.h1>

              {/* subtitle */}
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground md:text-sm">
                48 ENTER · ONE SURVIVES · 11 JUN — 28 JUL 2026
              </p>

              {/* hosts */}
              <div className="mt-5 flex flex-wrap gap-3">
                {hosts.map((h) => (
                  <div
                    key={h.name}
                    className="glass flex items-center gap-2.5 rounded-xl px-3 py-2"
                  >
                    <img
                      src={`https://flagcdn.com/w80/${h.code}.png`}
                      alt={h.name}
                      className="h-6 w-9 rounded-sm object-cover"
                    />
                    <div className="flex flex-col leading-tight">
                      <span className="text-[11px] font-black tracking-wide text-foreground">{h.name}</span>
                      <span className="text-[8px] font-semibold tracking-wider text-muted-foreground">{h.cities}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* stats bar */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-strong relative mt-6 grid grid-cols-5 overflow-hidden rounded-2xl"
              >
                <div className="pointer-events-none absolute -left-10 -top-6 h-32 w-32 rounded-full bg-purple/30 blur-2xl" />
                {stats.map((s, i) => (
                  <div
                    key={s.l}
                    className={`relative flex flex-col items-start gap-1 px-3 py-3 md:px-4 ${
                      i < stats.length - 1 ? "border-r border-border/40" : ""
                    }`}
                  >
                    <span className="font-mono text-3xl font-black leading-none text-lime md:text-4xl">{s.v}</span>
                    <span className="text-[9px] font-bold tracking-widest text-muted-foreground">{s.l}</span>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* RIGHT — countdown + skeleton */}
            <div className="relative flex flex-col">
              {/* countdown */}
              <div className="flex justify-end gap-2">
                {cdItems.map((it) => (
                  <div
                    key={it.l}
                    className="flex w-[58px] flex-col items-center rounded-xl border border-border/60 bg-card px-2 py-2 backdrop-blur"
                  >
                    <span className="font-mono text-xl font-black tabular-nums text-foreground">{it.v}</span>
                    <span className="mt-0.5 text-[8px] font-bold tracking-widest text-muted-foreground">{it.l}</span>
                  </div>
                ))}
              </div>

              {/* skeleton + base */}
              <div className="relative mt-4 flex flex-col items-center lg:absolute lg:bottom-3 lg:right-0 lg:mt-0 lg:w-[320px]">
                <motion.img
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 0.4, type: "spring", stiffness: 80 }}
                  src={skeletonImg}
                  alt="Survives mascot"
                  className="pointer-events-none relative z-10 -mb-1 h-[240px] w-auto object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.7)] md:h-[280px] lg:h-[320px]"
                />
                {/* base / pedestal — skeleton stands on top */}
                <div className="relative z-0 -mt-1 w-[60%]">
                  <div className="absolute -top-1 left-1/2 h-4 w-full -translate-x-1/2 rounded-[50%] bg-lime/30 blur-md" />
                  <div className="relative mx-auto h-[5px] w-full rounded-full bg-lime shadow-[0_0_24px_oklch(0.88_0.24_130/0.8)]" />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* SEARCH BAR */}
        <div className="relative">
          <Search className="absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search nation — Brazil, Argentina, France..."
            className="h-14 w-full rounded-2xl border border-border/60 bg-background/40 pl-12 pr-20 text-sm text-foreground placeholder:text-muted-foreground backdrop-blur transition focus:border-lime/60 focus:outline-none focus:ring-2 focus:ring-lime/30"
          />
          <kbd className="absolute right-5 top-1/2 -translate-y-1/2 rounded-md border border-border/60 bg-background/60 px-2 py-1 font-mono text-[10px] font-bold text-muted-foreground">
            ⌘K
          </kbd>
        </div>

        {/* WELCOME BUBBLE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-strong relative flex flex-col items-center gap-4 overflow-hidden rounded-2xl p-4 md:flex-row md:gap-6 md:p-5"
        >
          <img
            src={welcomeBubble}
            alt="Welcome from your survival commander"
            className="h-28 w-auto shrink-0 object-contain drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)] md:h-32"
          />
          <div className="flex-1 text-center md:text-left">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-lime">First time here?</p>
            <h3 className="mt-1 font-display text-xl font-black uppercase tracking-tight md:text-2xl">
              Learn how to <span className="gradient-text-lime">SURVIVE</span>
            </h3>
            <p className="mt-1 text-xs text-muted-foreground md:text-sm">
              48 nations enter. Only one survives the onchain tournament. Learn the rules, statuses and bracket.
            </p>
          </div>
          <Link
            to="/faq"
            className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-[11px] font-black uppercase tracking-widest text-primary-foreground glow-lime transition-transform hover:scale-105"
          >
            How it works <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>

        {/* CALENDARIO + NOTICIAS CARDS */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Link
            to="/news"
            className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-border/60 bg-background/40 p-3 transition hover:-translate-y-1 hover:border-lime/60 hover:shadow-[0_10px_40px_-10px_oklch(0.88_0.24_130/0.5)]"
          >
            <img
              src={calendarioCard}
              alt="Tournament calendar"
              className="h-24 w-auto shrink-0 rounded-xl object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)] md:h-28"
            />
            <div className="flex-1">
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-lime">Schedule</p>
              <h4 className="mt-1 font-display text-lg font-black uppercase tracking-tight">CALENDAR</h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Check dates, kickoff times and host cities for all 104 matches.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-lime" />
          </Link>

          <Link
            to="/news"
            className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-border/60 bg-background/40 p-3 transition hover:-translate-y-1 hover:border-purple/60 hover:shadow-[0_10px_40px_-10px_oklch(0.5_0.27_295/0.5)]"
          >
            <img
              src={noticiasCard}
              alt="Tournament news"
              className="h-24 w-auto shrink-0 rounded-xl object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)] md:h-28"
            />
            <div className="flex-1">
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-purple">Updates</p>
              <h4 className="mt-1 font-display text-lg font-black uppercase tracking-tight">NEWS</h4>
              <p className="mt-1 text-xs text-muted-foreground">
                Catch every drop, event and market move of the tournament.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-purple" />
          </Link>
        </div>

        {/* CTA row */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/tokens"
            className="rounded-full bg-lime px-6 py-3 text-xs font-black uppercase tracking-widest text-primary-foreground glow-lime transition-transform hover:scale-105"
          >
            Enter Survival Market
          </Link>
          <Link
            to="/bracket"
            className="rounded-full border border-border bg-background/30 px-6 py-3 text-xs font-black uppercase tracking-widest backdrop-blur transition hover:border-lime/60 hover:text-lime"
          >
            View Bracket
          </Link>
        </div>
      </div>
    </div>
  );
}

const PHASES = [
  { key: "group", label: "GROUP" },
  { key: "r16", label: "R16" },
  { key: "qf", label: "QF" },
  { key: "sf", label: "SF" },
  { key: "final", label: "FINAL" },
];
const CURRENT_PHASE = 0; // group stage

function RoadToTheFinal() {
  const progressPct = (CURRENT_PHASE / (PHASES.length - 1)) * 100;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-strong relative overflow-hidden rounded-2xl p-4 md:p-5"
    >
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-lime">Roadmap</p>
          <h3 className="mt-1 font-display text-xl font-black uppercase tracking-tight md:text-2xl">
            ROAD TO THE <span className="gradient-text-lime">FINAL</span>
          </h3>
        </div>
        <span className="hidden font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground md:block">
          Phase 1 of 5 · Group Stage
        </span>
      </div>

      <div className="relative px-2 pb-3 pt-10 md:px-6">
        {/* track */}
        <div className="relative h-2 w-full rounded-full bg-background/60">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: `${progressPct + 8}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-lime via-lime to-purple shadow-[0_0_18px_oklch(0.88_0.24_130/0.6)]"
          />
        </div>

        {/* runner mascot on current phase */}
        <motion.img
          src={skeletonRunner}
          alt=""
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, type: "spring", stiffness: 90 }}
          className="absolute -top-1 h-16 w-auto -translate-x-1/2 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]"
          style={{ left: `calc(${(CURRENT_PHASE / (PHASES.length - 1)) * 100}% + 0.5rem)` }}
        />

        {/* nodes */}
        <div className="absolute inset-x-2 top-[34px] flex justify-between md:inset-x-6">
          {PHASES.map((p, i) => {
            const done = i <= CURRENT_PHASE;
            return (
              <div key={p.key} className="flex flex-col items-center" style={{ width: 0 }}>
                <span
                  className={`relative -mt-[5px] h-3 w-3 rounded-full border-2 ${
                    done
                      ? "border-lime bg-lime shadow-[0_0_10px_oklch(0.88_0.24_130/0.8)]"
                      : "border-border bg-background"
                  }`}
                />
                <span
                  className={`mt-2 font-mono text-[10px] font-black tracking-widest ${
                    done ? "text-lime" : "text-muted-foreground"
                  }`}
                >
                  {p.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* finish flag */}
        <Flag className="absolute -top-2 right-0 h-7 w-7 text-lime drop-shadow-[0_0_12px_oklch(0.88_0.24_130/0.7)] md:right-2" />
      </div>
    </motion.div>
  );
}
