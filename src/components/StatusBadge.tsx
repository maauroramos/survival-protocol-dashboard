import { Snowflake, X } from "lucide-react";
import winnerImg from "@/assets/status/winner.png";

export type BadgeStatus =
  | "alive"
  | "survivor"
  | "active"
  | "frozen"
  | "fallen"
  | "winner"
  | "champion";

type Kind = "alive" | "frozen" | "fallen" | "winner";

const kindMap: Record<BadgeStatus, Kind> = {
  alive: "alive",
  survivor: "alive",
  active: "alive",
  frozen: "frozen",
  fallen: "fallen",
  winner: "winner",
  champion: "winner",
};

const sizes = {
  xs: { pill: "h-5 px-1.5 gap-1 text-[8px]", icon: "h-2.5 w-2.5", dot: "h-1.5 w-1.5" },
  sm: { pill: "h-6 px-2 gap-1.5 text-[9px]", icon: "h-3 w-3", dot: "h-2 w-2" },
  md: { pill: "h-7 px-2.5 gap-1.5 text-[10px]", icon: "h-3.5 w-3.5", dot: "h-2 w-2" },
  lg: { pill: "h-9 px-3.5 gap-2 text-xs", icon: "h-4 w-4", dot: "h-2.5 w-2.5" },
};

export function StatusBadge({
  status,
  size = "sm",
  className = "",
}: {
  status: BadgeStatus;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const kind = kindMap[status];
  const s = sizes[size];

  if (kind === "winner") {
    return (
      <img
        src={winnerImg}
        alt="Winner"
        loading="lazy"
        className={`shrink-0 select-none object-contain ${
          size === "xs" ? "h-5 w-9" : size === "sm" ? "h-7 w-12" : size === "md" ? "h-10 w-[72px]" : "h-16 w-28"
        } ${className}`}
      />
    );
  }

  const base = `inline-flex items-center justify-center rounded-full font-mono font-bold uppercase tracking-[0.18em] shrink-0 select-none ring-1 ${s.pill} ${className}`;

  if (kind === "alive") {
    return (
      <span
        className={`${base} status-live-badge`}
        aria-label="Live"
      >
        <span className={`relative ${s.dot}`}>
          <span className="status-live-ping absolute inset-0 rounded-full" />
          <span className="status-live-dot absolute inset-0 rounded-full" />
        </span>
        Live
      </span>
    );
  }

  if (kind === "fallen") {
    return (
      <span
        className={`${base} bg-fallen/10 text-fallen ring-fallen/35`}
        aria-label="Fallen"
      >
        <X className={`${s.icon} status-fallen-cross`} strokeWidth={3} />
        Fallen
      </span>
    );
  }

  // frozen
  return (
    <span
      className={`${base} status-frozen-badge`}
      aria-label="Frozen"
    >
      <span className={`relative inline-flex ${s.icon}`}>
        <Snowflake className={`${s.icon} status-frozen-flake`} strokeWidth={2.4} />
        <span className="status-frozen-freeze pointer-events-none absolute inset-0 rounded-full" />
      </span>
      Frozen
    </span>
  );
}
