"use client";

import { motion } from "framer-motion";

export default function AboutTheEngineerPage() {
  return (
    <div className="min-h-screen bg-background px-6 py-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <motion.header
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-3"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">
            About the Engineer
          </p>
          <h1 className="text-4xl font-semibold text-white md:text-5xl">
            About the Engineer
          </h1>
          <p className="text-lg text-white/65">
            Built for Reliability, Engineered for Scale
          </p>
        </motion.header>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="rounded-2xl border border-panelBorder/60 bg-panel/60 p-8 text-white/70 backdrop-blur"
        >
          <h2 className="text-xl font-semibold text-white">
            Professional Profile
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            Ram Gawas is a DevOps engineer focused on resilient infrastructure,
            automation-first delivery, and observability-driven operations. His
            work centers on shaping deployment systems that minimize recovery
            time, surface actionable telemetry, and empower teams to ship with
            confidence.
          </p>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="rounded-2xl border border-panelBorder/60 bg-panel/50 p-8 text-white/70 backdrop-blur"
        >
          <h2 className="text-xl font-semibold text-white">
            Architecture Philosophy
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            Systems are designed to be calm under pressure: decoupled services,
            consistent telemetry, and automation that treats failures as routine
            events. Every interface is built to reduce cognitive load while
            preserving the depth needed for incident response and long-term
            reliability.
          </p>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="rounded-2xl border border-panelBorder/60 bg-panel/50 p-8 backdrop-blur"
        >
          <h2 className="text-xl font-semibold text-white">
            Architecture Diagram
          </h2>
          <div className="mt-6 flex h-48 items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/5 text-xs uppercase tracking-[0.28em] text-white/45">
            Diagram Placeholder
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex flex-wrap items-center gap-4"
        >
          <a
            href="https://github.com/ramgawas"
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-panelBorder/60 bg-white/5 px-5 py-3 text-xs uppercase tracking-[0.28em] text-white/60 transition hover:border-white/20 hover:text-white"
          >
            GitHub
          </a>
          <a
            href="https://ramgawas.dev"
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-panelBorder/60 bg-white/5 px-5 py-3 text-xs uppercase tracking-[0.28em] text-white/60 transition hover:border-white/20 hover:text-white"
          >
            Portfolio
          </a>
        </motion.section>
      </div>
    </div>
  );
}
