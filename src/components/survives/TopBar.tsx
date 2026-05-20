import { useMemo, useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Search, Wallet, X } from "lucide-react";
import { allTeams, flagUrl } from "@/lib/survives-data";
import { useT } from "@/lib/i18n";

function shortAddr(a: string) {
  return `${a.slice(0, 4)}…${a.slice(-4)}`;
}

export function TopBar() {
  const navigate = useNavigate();
  const { t } = useT();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [addr, setAddr] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return allTeams
      .filter(
        (t) =>
          t.code.toLowerCase().includes(s) ||
          t.name.toLowerCase().includes(s),
      )
      .slice(0, 6);
  }, [q]);

  useEffect(() => {
    const stored = localStorage.getItem("survives:wallet");
    if (stored) setAddr(stored);
    const onStorage = (e: StorageEvent) => {
      if (e.key === "survives:wallet") setAddr(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const go = (code: string) => {
    setQ("");
    setOpen(false);
    navigate({ to: "/tokens/$code", params: { code } });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results[0]) go(results[0].code);
  };

  const connectWallet = async () => {
    const eth = (window as unknown as {
      ethereum?: { request: (a: { method: string }) => Promise<string[]> };
    }).ethereum;
    if (!eth) {
      // demo fallback: deterministic mock address
      const mock = "0xDEMO" + Math.random().toString(16).slice(2, 10).padEnd(36, "0");
      setAddr(mock);
      localStorage.setItem("survives:wallet", mock);
      window.dispatchEvent(new StorageEvent("storage", { key: "survives:wallet", newValue: mock }));
      return;
    }
    try {
      const accounts = await eth.request({ method: "eth_requestAccounts" });
      if (accounts?.[0]) {
        setAddr(accounts[0]);
        localStorage.setItem("survives:wallet", accounts[0]);
        window.dispatchEvent(new StorageEvent("storage", { key: "survives:wallet", newValue: accounts[0] }));
      }
    } catch {
      /* user rejected */
    }
  };

  return (
    <div className="flex h-12 items-center justify-between gap-3 border-b border-border/40 bg-background/60 px-4 backdrop-blur-xl">
      <div ref={wrapRef} className="relative w-full max-w-[340px]">
        <form onSubmit={onSubmit}>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              placeholder={t("topbar.search")}
              className="h-9 w-full rounded-full border border-border/60 bg-background/60 pl-9 pr-9 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-lime/60 focus:outline-none focus:ring-1 focus:ring-lime/40"
            />
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setOpen(false);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </form>

        {open && results.length > 0 && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-border/60 bg-background/95 shadow-2xl backdrop-blur-xl">
            {results.map((t) => (
              <button
                key={t.code}
                type="button"
                onClick={() => go(t.code)}
                className="flex w-full items-center gap-3 border-b border-border/30 px-3 py-2 text-left text-xs transition-colors last:border-b-0 hover:bg-lime/10"
              >
                <img
                  src={flagUrl(t.code, 40)}
                  alt=""
                  className="h-4 w-6 rounded-sm object-cover"
                />
                <span className="font-bold text-lime">{t.code}</span>
                <span className="truncate text-muted-foreground">{t.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Link
          to="/portfolio"
          className="hidden rounded-full border border-border/60 bg-background/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition hover:border-lime/50 hover:text-foreground sm:inline-flex"
        >
          {t("topbar.portfolio")}
        </Link>
        <button
          onClick={connectWallet}
          className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-full bg-lime px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-primary-foreground glow-lime transition-transform hover:scale-105"
        >
          <Wallet className="relative z-10 h-3.5 w-3.5" />
          <span className="relative z-10">
            {addr ? shortAddr(addr) : t("topbar.connect")}
          </span>
          <span className="absolute inset-0 -translate-x-full bg-lime-glow transition-transform duration-500 group-hover:translate-x-0" />
        </button>
      </div>
    </div>
  );
}