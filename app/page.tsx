"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const chartData = [
  { day: "Mon", success: 12, failed: 2 },
  { day: "Tue", success: 18, failed: 1 },
  { day: "Wed", success: 15, failed: 4 },
  { day: "Thu", success: 20, failed: 1 },
  { day: "Fri", success: 24, failed: 2 },
  { day: "Sat", success: 16, failed: 3 },
  { day: "Sun", success: 22, failed: 1 },
];

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.25),_transparent_55%)]">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute right-10 top-40 h-72 w-72 rounded-full bg-purple-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute left-1/3 top-[30rem] h-64 w-64 rounded-full bg-cyan-500/20 blur-[120px]" />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col gap-20 px-6 pb-16 pt-16">
        <motion.header
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="flex flex-col gap-10"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm uppercase tracking-[0.3em] text-white/50">
              DeployPulse
            </span>
            <Link href="/dashboard">
              <Button variant="subtle">Open Dashboard</Button>
            </Link>
          </div>
          <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-6">
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.6 }}
                className="text-5xl font-semibold leading-tight text-white md:text-6xl"
              >
                Track every deploy, prevent every outage.
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-lg text-white/70"
              >
                DeployPulse unifies GitHub, Vercel, and Render into one premium
                CI/CD command center. Detect failures fast, ship rollback plans,
                and publish release notes automatically.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="flex flex-wrap gap-4"
              >
                <Link href="/dashboard">
                  <Button size="lg">View Live Dashboard</Button>
                </Link>
                <Button variant="outline" size="lg">
                  Connect Integrations
                </Button>
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-xs uppercase tracking-[0.24em] text-white/40"
              >
                A DevOps system engineered by Ram Gawas.
              </motion.p>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              className="rounded-2xl border border-panelBorder/60 bg-panel/60 p-6 backdrop-blur"
            >
              <div className="flex items-center justify-between text-sm text-white/60">
                <span>Live Deploy Health</span>
                <span className="text-emerald-300">+12% this week</span>
              </div>
              <div className="mt-6 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="success" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.6} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="failed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ef4444" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" tick={{ fill: "rgba(255,255,255,0.6)" }} />
                    <YAxis tick={{ fill: "rgba(255,255,255,0.6)" }} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(15,15,20,0.9)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        color: "white",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="success"
                      stroke="#818cf8"
                      fill="url(#success)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="failed"
                      stroke="#f87171"
                      fill="url(#failed)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        </motion.header>

        <section className="grid gap-6 lg:grid-cols-3">
          {[
            {
              title: "Instant Failure Detection",
              body: "Pinpoint root causes with summarized build logs, warnings, and error clusters.",
            },
            {
              title: "Multi-Project Visibility",
              body: "Monitor every Vercel and Render deployment with premium status indicators.",
            },
            {
              title: "Automated Release Notes",
              body: "Generate polished release notes based on commit ranges and PR metadata.",
            },
          ].map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full border-panelBorder/60 bg-panel/70">
                <CardHeader>
                  <CardTitle>{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-white/60">
                  {item.body}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </section>

        <section className="grid gap-8 rounded-2xl border border-panelBorder/60 bg-panel/60 p-8 backdrop-blur lg:grid-cols-[1fr_1fr]">
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold text-white">
              See deployments the moment they happen
            </h2>
            <p className="text-white/70">
              Connect GitHub webhooks, Vercel, and Render APIs, then let
              DeployPulse unify your deploy intelligence. Alerts flow to
              Telegram instantly.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/auth/signin">
                <Button>Get Started</Button>
              </Link>
              <Link href="/integrations">
                <Button variant="outline">View Integrations</Button>
              </Link>
            </div>
          </div>
          <div className="grid gap-4">
            <div className="rounded-2xl border border-panelBorder/60 bg-white/5 p-4">
              <p className="text-sm text-white/70">Queued deployments</p>
              <p className="mt-2 text-2xl font-semibold text-white">4</p>
            </div>
            <div className="rounded-2xl border border-panelBorder/60 bg-white/5 p-4">
              <p className="text-sm text-white/70">Average build time</p>
              <p className="mt-2 text-2xl font-semibold text-white">3m 28s</p>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
