import type { Deployment } from "@prisma/client";

export function calculateSuccessRate(deployments: Deployment[]) {
  if (!deployments.length) return 0;
  const success = deployments.filter((d) => d.status === "success").length;
  return Math.round((success / deployments.length) * 100);
}

export function calculateAverageBuildTime(deployments: Deployment[]) {
  const durations = deployments
    .map((d) => d.durationSeconds ?? 0)
    .filter((duration) => duration > 0);
  if (!durations.length) return 0;
  return Math.round(
    durations.reduce((sum, duration) => sum + duration, 0) / durations.length
  );
}

export function calculateMttr(deployments: Deployment[]) {
  const sorted = [...deployments].sort(
    (a, b) =>
      (a.startedAt?.getTime() ?? 0) - (b.startedAt?.getTime() ?? 0)
  );
  const recoveryTimes: number[] = [];
  let lastFailure: Deployment | null = null;

  for (const deployment of sorted) {
    if (deployment.status === "failed") {
      lastFailure = deployment;
    }
    if (deployment.status === "success" && lastFailure?.finishedAt) {
      const recovery =
        deployment.finishedAt?.getTime() ?? deployment.createdAt.getTime();
      recoveryTimes.push(recovery - lastFailure.finishedAt.getTime());
      lastFailure = null;
    }
  }

  if (!recoveryTimes.length) return 0;
  const averageMs =
    recoveryTimes.reduce((sum, value) => sum + value, 0) / recoveryTimes.length;
  return Math.round(averageMs / 1000);
}
