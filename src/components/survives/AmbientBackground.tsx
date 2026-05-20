import { motion } from "framer-motion";

export function AmbientBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Base radial gradient */}
      <div
        className="absolute inset-0"
        style={{ background: "var(--gradient-hero)" }}
      />
      {/* Floating blobs */}
      <motion.div
        className="absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full opacity-40 blur-3xl"
        style={{ background: "var(--lime)" }}
        animate={{ y: [0, 40, 0], x: [0, -20, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-60 -left-40 h-[700px] w-[700px] rounded-full opacity-50 blur-3xl"
        style={{ background: "var(--purple)" }}
        animate={{ y: [0, -50, 0], x: [0, 30, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 left-1/2 h-[400px] w-[400px] rounded-full opacity-30 blur-3xl"
        style={{ background: "var(--purple-deep)" }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}