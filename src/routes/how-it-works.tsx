import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Coins, Swords, TrendingDown, Vault, Flame, Crown } from "lucide-react";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({ meta: [{ title: "How It Works — Survives.fun" }] }),
  component: HowItWorksPage,
});

const steps = [
  { icon: Coins, title: "Buy Survival Tokens", desc: "Pick a nation. Acquire its token on the Solana survival market." },
  { icon: Swords, title: "Teams Compete", desc: "Real World Cup matches drive on-chain outcomes for each token." },
  { icon: TrendingDown, title: "Losing Token Falls", desc: "When a nation is eliminated, its token enters absorption mode." },
  { icon: Vault, title: "Treasury Absorbed", desc: "Fallen treasuries flow into surviving tokens proportionally." },
  { icon: Flame, title: "Survivor Supply Burns", desc: "Burns reduce supply as survivors advance — scarcity compounds." },
  { icon: Crown, title: "One Champion Remains", desc: "The final survivor inherits the entire prize pool. Winner takes all." },
];

function HowItWorksPage() {
  return (
    <div className="h-full w-full px-4 pb-4 md:px-8 lg:px-12">
      <div className="mx-auto flex h-full max-w-[1500px] flex-col">
        <div className="mb-4">
          <h1 className="font-display text-3xl font-black tracking-tight md:text-5xl">
            HOW IT <span className="gradient-text-lime">WORKS</span>
          </h1>
          <p className="mt-1 text-xs font-semibold tracking-widest text-muted-foreground">
            SIX STEPS · ONCHAIN · IRREVERSIBLE
          </p>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-3 overflow-auto md:grid-cols-2 lg:grid-cols-3 scroll-y">
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="glass relative overflow-hidden rounded-2xl p-6"
            >
              <div className="absolute right-4 top-3 font-mono text-5xl font-black text-white/5">
                0{i + 1}
              </div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-lime/10 ring-1 ring-lime/30">
                <s.icon className="h-6 w-6 text-lime" />
              </div>
              <h3 className="font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              <motion.div
                className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-lime/0 via-lime to-lime/0"
                initial={{ width: "0%" }}
                whileInView={{ width: "100%" }}
                transition={{ duration: 1.2, delay: i * 0.1 }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}