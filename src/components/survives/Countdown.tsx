import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";

const TARGET = new Date("2026-06-11T20:00:00Z").getTime();

function getTimeLeft() {
  const diff = Math.max(0, TARGET - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const minutes = Math.floor((diff / 60000) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function Countdown({ compact = false }: { compact?: boolean }) {
  const { t: tr } = useT();
  const [t, setT] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    setT(getTimeLeft());
    const id = setInterval(() => setT(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  const items = [
    { v: t.days, l: tr("countdown.days") },
    { v: t.hours, l: tr("countdown.hrs") },
    { v: t.minutes, l: tr("countdown.min") },
    { v: t.seconds, l: tr("countdown.sec") },
  ];

  if (compact) {
    return (
      <div className="hidden items-center gap-1.5 md:flex">
        {items.map((it) => (
          <div
            key={it.l}
            className="flex min-w-[42px] flex-col items-center rounded-md border border-border/60 bg-background/40 px-2 py-1 backdrop-blur"
          >
            <span className="font-mono text-sm font-bold leading-none tabular-nums">
              {String(it.v).padStart(2, "0")}
            </span>
            <span className="mt-0.5 text-[8px] font-semibold tracking-widest text-muted-foreground">
              {it.l}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {items.map((it) => (
        <div
          key={it.l}
          className="glass relative flex h-24 w-24 flex-col items-center justify-center rounded-2xl"
        >
          <span className="font-mono text-4xl font-black tabular-nums text-foreground">
            {String(it.v).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[10px] font-bold tracking-[0.2em] text-muted-foreground">
            {it.l}
          </span>
          <div className="absolute inset-0 rounded-2xl ring-1 ring-lime/20" />
        </div>
      ))}
    </div>
  );
}