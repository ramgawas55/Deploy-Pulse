"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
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
import { Clock, ShieldCheck, Zap } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type DashboardMetrics = {
  deployments24h: number;
  successRate: number;
  averageBuildTime: number;
  mttr: number;
};

type Deployment = {
  id: string;
  status: string;
  provider: string;
  startedAt: string | null;
  finishedAt: string | null;
  durationSeconds: number | null;
  commitSha: string | null;
  branch: string | null;
  author: string | null;
  environment: string;
  providerUrl: string | null;
  project: { name: string };
};

type Project = {
  id: string;
  name: string;
  provider: string;
  environment: string;
  lastDeployment: Deployment | null;
};

type DashboardData = {
  metrics: DashboardMetrics;
  projects: Project[];
};

const defaultMetrics: DashboardMetrics = {
  deployments24h: 0,
  successRate: 0,
  averageBuildTime: 0,
  mttr: 0,
};

const chartData = [
  { day: "Mon", duration: 180 },
  { day: "Tue", duration: 220 },
  { day: "Wed", duration: 160 },
  { day: "Thu", duration: 250 },
  { day: "Fri", duration: 210 },
  { day: "Sat", duration: 190 },
  { day: "Sun", duration: 240 },
];

function statusBadge(status?: string) {
  if (!status) return "default";
  if (status === "success") return "success";
  if (status === "failed") return "danger";
  if (status === "building" || status === "queued") return "warning";
  return "default";
}

function statusGlow(status?: string) {
  if (status === "failed") return "animate-pulseBorder";
  if (status === "success") return "shadow-[0_0_18px_rgba(34,197,94,0.4)]";
  return "";
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const [dashboardRes, deploymentsRes] = await Promise.all([
        fetch("/api/dashboard"),
        fetch("/api/deployments"),
      ]);
      if (dashboardRes.ok) {
        const json = (await dashboardRes.json()) as DashboardData;
        setData(json);
      }
      if (deploymentsRes.ok) {
        const json = (await deploymentsRes.json()) as Deployment[];
        setDeployments(json);
      }
      setLoading(false);
    };
    load();
  }, []);

  const metrics = data?.metrics ?? defaultMetrics;

  const topMetrics = useMemo(
    () => [
      {
        label: "Deployments (24h)",
        value: metrics.deployments24h,
        icon: Zap,
      },
      {
        label: "7-Day Success Rate",
        value: `${metrics.successRate}%`,
        icon: ShieldCheck,
      },
      {
        label: "Average Build Time",
        value: metrics.averageBuildTime
          ? `${metrics.averageBuildTime}s`
          : "—",
        icon: Clock,
      },
      {
        label: "MTTR",
        value: metrics.mttr ? `${metrics.mttr}s` : "—",
        icon: Clock,
      },
    ],
    [metrics]
  );

  return (
    <div className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto flex max-w-6xl gap-8">
        <aside className="hidden w-60 flex-col justify-between rounded-2xl border border-panelBorder/60 bg-panel/50 p-6 text-sm text-white/70 backdrop-blur lg:flex">
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold tracking-[0.3em] text-white/70">
                RG
              </span>
              <span className="text-xs uppercase tracking-[0.3em] text-white/50">
                DeployPulse
              </span>
            </div>
            <div className="space-y-3 text-xs uppercase tracking-[0.25em] text-white/40">
              <span className="block text-white/70">Dashboard</span>
              <Link
                href="/about-the-engineer"
                className="block transition hover:text-white/80"
              >
                About the Engineer
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-transparent px-3 py-3 text-[10px] uppercase tracking-[0.24em] text-white/40 transition hover:border-white/10 hover:bg-white/5 hover:text-white/70">
            <div className="text-xs font-semibold tracking-[0.28em] text-white/60">
              RG Systems
            </div>
            <div className="mt-2 text-[10px] text-white/35">
              Infrastructure • Automation • Reliability
            </div>
          </div>
        </aside>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex-1"
        >
          <div className="flex flex-col gap-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-white/40">
              DeployPulse
            </p>
            <h1 className="text-3xl font-semibold text-white">Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/integrations">
              <Button variant="outline">Connect Integrations</Button>
            </Link>
            <Link href="/projects/new">
              <Button>Add Project</Button>
            </Link>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {topMetrics.map((metric) => (
            <Card key={metric.label} className="border-panelBorder/60 bg-panel/70">
              <CardContent className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-white/50">{metric.label}</p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {metric.value}
                  </p>
                </div>
                <metric.icon className="h-6 w-6 text-indigo-300" />
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-panelBorder/60 bg-panel/70">
            <CardHeader>
              <CardTitle>Build Performance</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="duration" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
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
                    dataKey="duration"
                    stroke="#818cf8"
                    fill="url(#duration)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="border-panelBorder/60 bg-panel/70">
            <CardHeader>
              <CardTitle>Active Projects</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading && (
                <>
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                </>
              )}
              {!loading && (!data?.projects.length ? (
                <p className="text-sm text-white/60">
                  Connect a project to see deployment activity.
                </p>
              ) : (
                data?.projects.map((project) => (
                  <motion.div
                    key={project.id}
                    whileHover={{ y: -6 }}
                    className="rounded-2xl border border-panelBorder/60 bg-white/5 p-4 transition-shadow hover:shadow-glow"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-base font-medium text-white">
                          {project.name}
                        </p>
                        <p className="text-xs text-white/50">
                          {project.environment}
                        </p>
                      </div>
                      <Badge variant="info">{project.provider}</Badge>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs text-white/60">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            project.lastDeployment?.status === "success"
                              ? "bg-emerald-400"
                              : project.lastDeployment?.status === "failed"
                              ? "bg-red-400"
                              : "bg-amber-400",
                            "animate-pulse"
                          )}
                        />
                        <span>{project.lastDeployment?.status ?? "idle"}</span>
                      </div>
                      <span>
                        {project.lastDeployment?.finishedAt
                          ? new Date(project.lastDeployment.finishedAt).toLocaleString()
                          : "No deploy yet"}
                      </span>
                    </div>
                  </motion.div>
                ))
              ))}
            </CardContent>
          </Card>
        </section>

        <Card className="border-panelBorder/60 bg-panel/70">
          <CardHeader>
            <CardTitle>Recent Deployments</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </div>
            ) : deployments.length === 0 ? (
              <p className="text-sm text-white/60">
                Deployments will appear once integrations are connected.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Commit</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Duration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deployments.map((deployment) => (
                    <Fragment key={deployment.id}>
                      <TableRow
                        key={deployment.id}
                        className="cursor-pointer"
                        onClick={() =>
                          setExpanded(
                            expanded === deployment.id ? null : deployment.id
                          )
                        }
                      >
                        <TableCell>{deployment.project.name}</TableCell>
                        <TableCell>
                          <Badge variant={statusBadge(deployment.status)}>
                            <span
                              className={cn(
                                "mr-2 inline-flex h-2 w-2 rounded-full",
                                deployment.status === "success"
                                  ? "bg-emerald-400"
                                  : deployment.status === "failed"
                                  ? "bg-red-400"
                                  : "bg-amber-400"
                              )}
                            />
                            {deployment.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-white/70">
                          {deployment.commitSha?.slice(0, 7) ?? "—"}
                        </TableCell>
                        <TableCell className="text-white/70">
                          {deployment.branch ?? "—"}
                        </TableCell>
                        <TableCell className="text-white/70">
                          {deployment.durationSeconds
                            ? `${deployment.durationSeconds}s`
                            : "—"}
                        </TableCell>
                      </TableRow>
                      <TableRow key={`${deployment.id}-expanded`}>
                        <TableCell colSpan={5} className="p-0">
                          <motion.div
                            initial={false}
                            animate={{
                              height: expanded === deployment.id ? "auto" : 0,
                              opacity: expanded === deployment.id ? 1 : 0,
                            }}
                            className="overflow-hidden"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-panelBorder/40 bg-white/5 px-4 py-4">
                              <div className="flex items-center gap-3 text-sm text-white/70">
                                <span
                                  className={cn(
                                    "h-3 w-3 rounded-full",
                                    statusGlow(deployment.status)
                                  )}
                                />
                                <span>{deployment.environment}</span>
                                <span>{deployment.provider}</span>
                              </div>
                              <div className="flex gap-2">
                                <Link href={`/deployments/${deployment.id}`}>
                                  <Button size="sm" variant="outline">
                                    View details
                                  </Button>
                                </Link>
                                {deployment.providerUrl ? (
                                  <a
                                    href={deployment.providerUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    <Button size="sm">Provider</Button>
                                  </a>
                                ) : null}
                              </div>
                            </div>
                          </motion.div>
                        </TableCell>
                      </TableRow>
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
