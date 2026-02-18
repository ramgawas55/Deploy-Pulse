import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { mapVercelStatus } from "@/lib/deployment-mapper";
import { upsertDeployment } from "@/lib/deployment-store";
import { handleFailureAlert } from "@/lib/alerts";

export async function POST(request: Request) {
  const payload = await request.json();
  const deployment = payload?.payload?.deployment ?? payload?.deployment;

  if (!deployment?.projectId) {
    return NextResponse.json({ ok: true });
  }

  const project = await prisma.project.findFirst({
    where: { provider: "vercel", providerProjectId: deployment.projectId },
  });

  if (!project) {
    return NextResponse.json({ ok: true });
  }

  const status = mapVercelStatus(deployment.state);
  const startedAt = deployment.created
    ? new Date(deployment.created)
    : new Date();
  const finishedAt = deployment.ready ? new Date(deployment.ready) : null;

  const record = await upsertDeployment({
    projectId: project.id,
    provider: "vercel",
    providerDeploymentId: deployment.uid,
    status,
    startedAt,
    finishedAt: finishedAt ?? undefined,
    durationSeconds:
      finishedAt && startedAt
        ? Math.round((finishedAt.getTime() - startedAt.getTime()) / 1000)
        : null,
    commitSha: deployment.meta?.githubCommitSha ?? null,
    branch: deployment.meta?.githubCommitRef ?? null,
    author: deployment.meta?.githubCommitAuthorLogin ?? null,
    environment: deployment.target ?? project.environment,
    providerUrl: deployment.url ? `https://${deployment.url}` : null,
  });

  await handleFailureAlert({
    projectId: project.id,
    projectName: project.name,
    provider: "vercel",
    status,
    branch: record.branch,
    commitSha: record.commitSha,
    providerUrl: record.providerUrl,
  });

  return NextResponse.json({ ok: true });
}
