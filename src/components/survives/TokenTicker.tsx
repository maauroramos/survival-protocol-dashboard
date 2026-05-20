import { allTeams, flagUrl } from "@/lib/survives-data";

function fmtMc(mc: number) {
  if (mc >= 1_000_000) return `$${(mc / 1_000_000).toFixed(2)}M`;
  if (mc >= 1_000) return `$${(mc / 1_000).toFixed(1)}K`;
  return `$${mc.toFixed(0)}`;
}

export function TokenTicker() {
  // duplicate the list so the marquee loops seamlessly
  const items = [...allTeams, ...allTeams];

  return (
    <div className="relative overflow-hidden border-b border-lime/20 bg-background/70 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent" />
      <div className="flex h-9 items-center">
        <div className="flex shrink-0 animate-[ticker_180s_linear_infinite] items-center gap-6 whitespace-nowrap pr-6">
          {items.map((t, i) => {
            const up = t.change24h >= 0;
            return (
              <div
                key={`${t.code}-${i}`}
                className="flex items-center gap-2 font-mono text-[11px]"
              >
                <img
                  src={flagUrl(t.code, 40)}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="h-3 w-[18px] shrink-0 rounded-[1px] object-cover ring-1 ring-white/15"
                />
                <span className="font-bold text-lime">{t.code}</span>
                <span className="text-muted-foreground">{fmtMc(t.marketCap)}</span>
                <span className={up ? "text-lime" : "text-destructive"}>
                  {up ? "↑" : "↓"} {Math.abs(t.change24h).toFixed(2)}%
                </span>
                <span className="text-border">|</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}