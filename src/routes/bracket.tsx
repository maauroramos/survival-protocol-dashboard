import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Trophy, Globe2 } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { allTeams } from "@/lib/survives-data";

export const Route = createFileRoute("/bracket")({
  head: () => ({ meta: [{ title: "Bracket — Survives.fun" }] }),
  component: BracketPage,
});

/* ---------- geometry ---------- */
const SLOT = 44; // vertical px per R32 slot
const MATCH_H = 38;
const MATCH_W = 152;
const COL_GAP = 34;
const ROUNDS = 5; // R32, R16, R8, QF, SF
const TOTAL_H = 16 * SLOT;
const ROUND_LABELS = ["32VOS", "16VOS", "8VOS", "CUARTOS", "SEMIS"] as const;
const SIDE_W = ROUNDS * MATCH_W + (ROUNDS - 1) * COL_GAP;
const CENTER_W = 300;
const NATURAL_W = SIDE_W * 2 + CENTER_W + 32; // px-4 padding
const NATURAL_H = TOTAL_H + 24;

const centerY = (round: number, i: number) =>
  (i + 0.5) * Math.pow(2, round) * SLOT;

const pick = (i: number) => allTeams[i % allTeams.length];

/* ---------- match pill ---------- */
function MatchPill({
  a,
  b,
  state,
}: {
  a: { code: string; flag: string };
  b: { code: string; flag: string };
  state: "decided" | "active" | "pending";
}) {
  const winnerA = state === "decided" && a.code.charCodeAt(0) % 2 === 0;
  const winnerB = state === "decided" && !winnerA;
  const borderCls =
    state === "active"
      ? "border-lime/70 shadow-[0_0_14px_oklch(0.88_0.24_130/0.35),inset_0_0_10px_oklch(0.88_0.24_130/0.08)]"
      : "border-lime/30";
  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-[5px] border ${borderCls} bg-[oklch(0.16_0.04_280/0.85)] backdrop-blur-sm`}
    >
      <div className="grid h-full grid-cols-2 divide-x divide-lime/15 text-[12px] font-mono">
        {([a, b] as const).map((t, idx) => {
          const isWin = idx === 0 ? winnerA : winnerB;
          const isLose = state === "decided" && !isWin;
          return (
            <div
              key={idx}
              className={`flex items-center justify-center gap-1.5 px-1.5 ${
                isLose ? "opacity-30" : ""
              }`}
            >
              <span className="text-[14px] leading-none">{t.flag}</span>
              <span
                className={`font-bold tracking-tight ${
                  isWin ? "text-lime" : "text-foreground/85"
                } ${isLose ? "line-through" : ""}`}
              >
                {t.code}
              </span>
            </div>
          );
        })}
      </div>
      {state === "active" && (
        <span className="pointer-events-none absolute inset-x-2 bottom-0 h-px animate-pulse bg-gradient-to-r from-transparent via-lime to-transparent" />
      )}
    </div>
  );
}

/* ---------- one half ---------- */
function Half({ side, baseOffset }: { side: "L" | "R"; baseOffset: number }) {
  const width = ROUNDS * MATCH_W + (ROUNDS - 1) * COL_GAP;

  const xForRound = (r: number) =>
    side === "L" ? r * (MATCH_W + COL_GAP) : (ROUNDS - 1 - r) * (MATCH_W + COL_GAP);

  return (
    <div className="relative shrink-0" style={{ width, height: TOTAL_H }}>
      {/* connectors */}
      <svg
        className="pointer-events-none absolute inset-0"
        width={width}
        height={TOTAL_H}
        style={{ overflow: "visible" }}
      >
        <defs>
          <linearGradient id={`glow-${side}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="oklch(0.88 0.24 130 / 0.15)" />
            <stop offset="50%" stopColor="oklch(0.88 0.24 130 / 0.55)" />
            <stop offset="100%" stopColor="oklch(0.88 0.24 130 / 0.15)" />
          </linearGradient>
        </defs>
        {Array.from({ length: ROUNDS - 1 }).flatMap((_, r) =>
          Array.from({ length: 16 / Math.pow(2, r + 1) }).map((_, i) => {
            const xStart =
              side === "L"
                ? xForRound(r) + MATCH_W
                : xForRound(r);
            const xEnd =
              side === "L"
                ? xForRound(r + 1)
                : xForRound(r + 1) + MATCH_W;
            const xMid = (xStart + xEnd) / 2;
            const yTop = centerY(r, i * 2);
            const yBot = centerY(r, i * 2 + 1);
            const yMid = centerY(r + 1, i);
            return (
              <path
                key={`${r}-${i}`}
                d={`M${xStart} ${yTop} H${xMid} V${yBot} H${xStart} M${xMid} ${yMid} H${xEnd}`}
                stroke="oklch(0.88 0.24 130 / 0.5)"
                strokeWidth="1"
                fill="none"
              />
            );
          }),
        )}
      </svg>

      {/* matches */}
      {Array.from({ length: ROUNDS }).flatMap((_, r) =>
        Array.from({ length: 16 / Math.pow(2, r) }).map((_, i) => {
          const cy = centerY(r, i);
          const left = xForRound(r);
          const seedBase = baseOffset + (r === 0 ? i * 2 : i * Math.pow(2, r + 1));
          const a = pick(seedBase);
          const b = pick(seedBase + Math.pow(2, r));
          const state: "decided" | "active" | "pending" =
            r <= 1 ? "decided" : r === 2 ? "active" : "pending";
          return (
            <motion.div
              key={`m-${r}-${i}`}
              initial={{ opacity: 0, x: side === "L" ? -8 : 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.02 * i + 0.04 * r, duration: 0.4 }}
              className="absolute"
              style={{
                left,
                top: cy - MATCH_H / 2,
                width: MATCH_W,
                height: MATCH_H,
              }}
            >
              <MatchPill a={a} b={b} state={state} />
            </motion.div>
          );
        }),
      )}
    </div>
  );
}

/* ---------- center: trophy + final ---------- */
function CenterCol() {
  return (
    <div className="relative flex shrink-0 flex-col items-center justify-center px-2" style={{ height: TOTAL_H, width: 300 }}>
      {/* top decorative line + trophy */}
      <div className="absolute left-1/2 top-0 flex -translate-x-1/2 flex-col items-center">
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="mt-4 flex h-20 w-20 items-center justify-center rounded-full bg-lime/10 ring-1 ring-lime/50 shadow-[0_0_30px_oklch(0.88_0.24_130/0.5)]"
        >
          <Trophy className="h-10 w-10 text-lime" />
        </motion.div>
        <div className="mt-2 h-10 w-px bg-gradient-to-b from-lime/60 to-transparent" />
      </div>

      {/* center final cluster — vertically centered */}
      <div className="flex items-center gap-2">
        {/* left SF box */}
        <div
          className="rounded-[5px] border border-lime/30 bg-[oklch(0.16_0.04_280/0.85)]"
          style={{ width: MATCH_W * 0.55, height: MATCH_H }}
        />
        <div className="h-px w-3 bg-lime/50" />
        {/* FINAL box */}
        <div className="relative">
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-[12px] font-black tracking-[0.3em] text-lime">
            FINAL
          </div>
          <div
            className="relative flex items-center justify-center rounded-md border-2 border-lime/70 bg-[oklch(0.18_0.05_280/0.9)] shadow-[0_0_40px_oklch(0.88_0.24_130/0.4),inset_0_0_20px_oklch(0.88_0.24_130/0.1)]"
            style={{ width: 150, height: 56 }}
          >
            <div className="font-display text-[13px] font-black tracking-widest text-lime">
              CHAMPION
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-md scanlines" />
          </div>
        </div>
        <div className="h-px w-3 bg-lime/50" />
        {/* right SF box */}
        <div
          className="rounded-[5px] border border-lime/30 bg-[oklch(0.16_0.04_280/0.85)]"
          style={{ width: MATCH_W * 0.55, height: MATCH_H }}
        />
      </div>

      {/* bottom diamond + globe */}
      <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center">
        <div className="mb-2 h-10 w-px bg-gradient-to-t from-lime/60 to-transparent" />
        <div className="rotate-45 h-2 w-2 bg-lime shadow-[0_0_10px_oklch(0.88_0.24_130/0.8)]" />
        <div className="mt-3 flex items-center gap-2 text-[9px] font-bold tracking-[0.3em] text-muted-foreground">
          <Globe2 className="h-3 w-3 text-lime" />
          WORLD CUP · 26
        </div>
      </div>
    </div>
  );
}

/* ---------- corner ornaments ---------- */
function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const map: Record<typeof pos, string> = {
    tl: "top-0 left-0",
    tr: "top-0 right-0 rotate-90",
    bl: "bottom-0 left-0 -rotate-90",
    br: "bottom-0 right-0 rotate-180",
  };
  return (
    <svg
      className={`pointer-events-none absolute ${map[pos]} text-lime/60`}
      width="42"
      height="42"
      viewBox="0 0 42 42"
      fill="none"
    >
      <path d="M2 18 V8 Q2 2 8 2 H18" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 14 V10 Q6 6 10 6 H14" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
    </svg>
  );
}

function BracketPage() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const compute = () => {
      const rect = el.getBoundingClientRect();
      const sx = rect.width / NATURAL_W;
      const sy = rect.height / NATURAL_H;
      setScale(Math.min(1.15, Math.max(0.35, Math.min(sx, sy))));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="h-full w-full px-3 pb-3 md:px-6">
      <div className="mx-auto flex h-full max-w-[1700px] flex-col">
        {/* outer frame */}
        <div className="glass-strong relative flex-1 overflow-hidden rounded-2xl border border-lime/20 p-4">
          <Corner pos="tl" />
          <Corner pos="tr" />
          <Corner pos="bl" />
          <Corner pos="br" />

          {/* heading */}
          <div className="mb-2 flex flex-col items-center">
            <h1 className="font-display text-2xl font-black tracking-[0.25em] md:text-3xl">
              KNOCKOUT <span className="gradient-text-lime">BRACKET</span>
            </h1>
            <div className="mt-1 flex items-center gap-3 text-[9px] font-bold tracking-[0.4em] text-muted-foreground">
              <span className="h-px w-8 bg-lime/40" />
              ROAD TO GLORY
              <span className="h-px w-8 bg-lime/40" />
            </div>
          </div>

          {/* auto-fit viewport */}
          <div
            ref={wrapRef}
            className="relative mt-2 h-[calc(100%-70px)] w-full overflow-hidden"
          >
            <div
              className="absolute left-1/2 top-0"
              style={{
                width: NATURAL_W,
                height: NATURAL_H,
                transform: `translateX(-50%) scale(${scale})`,
                transformOrigin: "top center",
              }}
            >
              {/* round labels row */}
              <div className="flex items-end justify-center gap-0">
                <div className="flex" style={{ width: SIDE_W }}>
                  {ROUND_LABELS.map((l, i) => (
                    <div
                      key={`l-${l}`}
                      className="text-center text-[11px] font-bold tracking-[0.3em] text-muted-foreground"
                      style={{ width: MATCH_W, marginRight: i < ROUNDS - 1 ? COL_GAP : 0 }}
                    >
                      {l}
                    </div>
                  ))}
                </div>
                <div style={{ width: CENTER_W }} />
                <div className="flex" style={{ width: SIDE_W }}>
                  {[...ROUND_LABELS].reverse().map((l, i) => (
                    <div
                      key={`r-${l}`}
                      className="text-center text-[11px] font-bold tracking-[0.3em] text-muted-foreground"
                      style={{ width: MATCH_W, marginRight: i < ROUNDS - 1 ? COL_GAP : 0 }}
                    >
                      {l}
                    </div>
                  ))}
                </div>
              </div>
              {/* bracket body */}
              <div className="mt-3 flex items-center justify-center">
                <Half side="L" baseOffset={0} />
                <CenterCol />
                <Half side="R" baseOffset={24} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}