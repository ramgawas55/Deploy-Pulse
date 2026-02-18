"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, ShieldAlert, Timer, Undo2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

type DeploymentDetail = {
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
  releaseNotes: string | null;
  logsSummary: {
    errorLines: string[];
    warningCount: number;
    importantLines: string[];
    rootCauseGuess: string;
  } | null;
  buildTimeline: { stage: string; start: string; end: string }[] | null;
  commits: { id: string; sha: string; message: string; author: string | null }[];
  project: { name: string };
};

const fallbackTimeline = [
  { stage: "Queued", start: "00:00", end: "00:20" },
  { stage: "Building", start: "00:20", end: "03:10" },
  { stage: "Deploying", start: "03:10", end: "04:05" },
  { stage: "Ready", start: "04:05", end: "04:08" },
];

function statusBadge(status?: string) {
  if (!status) return "default";
  if (status === "success") return "success";
  if (status === "failed") return "danger";
  if (status === "building" || status === "queued") return "warning";
  return "default";
}

export default function DeploymentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [deployment, setDeployment] = useState<DeploymentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/deployments/${params.id}`);
      if (response.ok) {
        const json = (await response.json()) as DeploymentDetail;
        setDeployment(json);
      }
      setLoading(false);
    };
    load();
  }, [params.id]);

  const timeline = useMemo(() => {
    return deployment?.buildTimeline?.length
      ? deployment.buildTimeline
      : fallbackTimeline;
  }, [deployment?.buildTimeline]);

  const handleRerun = async () => {
    setActionLoading(true);
    await fetch(`/api/deployments/${params.id}/rerun`, { method: "POST" });
    setActionLoading(false);
  };

  const handleRollback = async () => {
    setActionLoading(true);
    await fetch(`/api/deployments/${params.id}/rollback`, { method: "POST" });
    setActionLoading(false);
    setConfirmOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background px-6 py-12">
        <div className="mx-auto max-w-5xl space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      </div>
    );
  }

  if (!deployment) {
    return (
      <div className="min-h-screen bg-background px-6 py-12">
        <div className="mx-auto max-w-5xl text-white/70">
          Deployment not found.
        </div>
      </div>
    );
  }

  const isFailed = deployment.status === "failed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background px-6 py-12"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/dashboard" className="text-xs text-white/50">
              Back to Dashboard
            </Link>
            <h1 className="mt-2 text-3xl font-semibold text-white">
              {deployment.project.name}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {deployment.providerUrl ? (
              <a href={deployment.providerUrl} target="_blank" rel="noreferrer">
                <Button variant="outline">View on Provider</Button>
              </a>
            ) : null}
            <Button variant="subtle" onClick={handleRerun} disabled={actionLoading}>
              <Timer size={16} />
              Re-run Deployment
            </Button>
            <Button
              variant="danger"
              onClick={() => setConfirmOpen(true)}
              disabled={actionLoading}
            >
              <Undo2 size={16} />
              Rollback
            </Button>
          </div>
        </header>

        <motion.div
          initial={false}
          animate={isFailed ? { x: [0, -4, 4, -2, 2, 0] } : {}}
          transition={{ duration: 0.4 }}
          className={isFailed ? "rounded-2xl animate-pulseBorder" : ""}
        >
          <Card className="border-panelBorder/60 bg-panel/70">
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Badge variant={statusBadge(deployment.status)}>
                  {deployment.status}
                </Badge>
                <p className="mt-2 text-sm text-white/60">
                  {deployment.environment} · {deployment.provider}
                </p>
                <p className="mt-1 text-xs text-white/50">
                  Commit {deployment.commitSha?.slice(0, 7) ?? "—"} ·{" "}
                  {deployment.branch ?? "—"}
                </p>
              </div>
              <div className="text-right text-sm text-white/60">
                <p>
                  Duration{" "}
                  <span className="text-white">
                    {deployment.durationSeconds
                      ? `${deployment.durationSeconds}s`
                      : "—"}
                  </span>
                </p>
                <p>
                  Finished{" "}
                  <span className="text-white">
                    {deployment.finishedAt
                      ? new Date(deployment.finishedAt).toLocaleString()
                      : "—"}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-panelBorder/60 bg-panel/70">
            <CardHeader>
              <CardTitle>Build Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {timeline.map((stage) => (
                <div
                  key={stage.stage}
                  className="flex items-center justify-between rounded-2xl border border-panelBorder/40 bg-white/5 px-4 py-3 text-sm"
                >
                  <span className="text-white">{stage.stage}</span>
                  <span className="text-white/60">
                    {stage.start} → {stage.end}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-panelBorder/60 bg-panel/70">
            <CardHeader>
              <CardTitle>Log Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-white/70">
              <div className="flex items-center gap-2">
                {isFailed ? (
                  <ShieldAlert className="h-4 w-4 text-red-400" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                )}
                <span>
                  Root Cause Guess:{" "}
                  <span className="text-white">
                    {deployment.logsSummary?.rootCauseGuess ?? "—"}
                  </span>
                </span>
              </div>
              <div className="rounded-2xl border border-panelBorder/40 bg-white/5 p-3">
                <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                  Warnings
                </p>
                <p className="mt-2 text-lg text-white">
                  {deployment.logsSummary?.warningCount ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-panelBorder/40 bg-white/5 p-3">
                <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                  Error Lines
                </p>
                <ul className="mt-2 space-y-1 text-xs text-white/70">
                  {(deployment.logsSummary?.errorLines ?? ["No errors detected"]).map(
                    (line, index) => (
                      <li key={`${line}-${index}`}>{line}</li>
                    )
                  )}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="commits">
          <TabsList>
            <TabsTrigger value="commits">Commits</TabsTrigger>
            <TabsTrigger value="release">Release Notes</TabsTrigger>
            <TabsTrigger value="logs">Important Logs</TabsTrigger>
          </TabsList>
          <TabsContent value="commits">
            <Card className="border-panelBorder/60 bg-panel/70">
              <CardContent className="space-y-3">
                {deployment.commits.length ? (
                  deployment.commits.map((commit) => (
                    <div
                      key={commit.id}
                      className="rounded-2xl border border-panelBorder/40 bg-white/5 p-3 text-sm"
                    >
                      <p className="text-white">{commit.message}</p>
                      <p className="text-xs text-white/50">
                        {commit.sha.slice(0, 7)} · {commit.author ?? "unknown"}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-white/60">
                    No commits stored for this deployment.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="release">
            <Card className="border-panelBorder/60 bg-panel/70">
              <CardContent className="whitespace-pre-wrap text-sm text-white/70">
                {deployment.releaseNotes ?? "Release notes will appear here."}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="logs">
            <Card className="border-panelBorder/60 bg-panel/70">
              <CardContent className="space-y-2 text-sm text-white/70">
                {(deployment.logsSummary?.importantLines ?? [
                  "No important log lines captured.",
                ]).map((line, index) => (
                  <div
                    key={`${line}-${index}`}
                    className="rounded-2xl border border-panelBorder/40 bg-white/5 p-3"
                  >
                    {line}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Rollback</DialogTitle>
            <DialogDescription>
              Rollback will redeploy the last successful deployment for this
              project.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleRollback} disabled={actionLoading}>
              Confirm Rollback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
