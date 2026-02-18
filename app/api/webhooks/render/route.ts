import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { mapRenderStatus } from "@/lib/deployment-mapper";
import { upsertDeployment } from "@/lib/deployment-store";
import { handleFailureAlert } from "@/lib/alerts";

export async function POST(request: Request) {
  const payload = await request.json();
  const serviceId = payload?.service?.id ?? payload?.serviceId;
  const deploy = payload?.deploy ?? payload;

  if (!serviceId || !deploy?.id) {
    return NextResponse.json({ ok: true });
  }

  const project = await prisma.project.findFirst({
    where: { provider: "render", providerServiceId: serviceId },
  });

  if (!project) {
    return NextResponse.json({ ok: true });
  }

  const status = mapRenderStatus(deploy.status);
  const startedAt = deploy.startedAt ? new Date(deploy.startedAt) : new Date();
  const finishedAt = deploy.finishedAt ? new Date(deploy.finishedAt) : null;

  const record = await upsertDeployment({
    projectId: project.id,
    provider: "render",
    providerDeploymentId: deploy.id,
    status,
    startedAt,
    finishedAt: finishedAt ?? undefined,
    durationSeconds:
      finishedAt && startedAt
        ? Math.round((finishedAt.getTime() - startedAt.getTime()) / 1000)
        : null,
    commitSha: deploy.commit?.id ?? null,
    branch: deploy.branch ?? null,
    author: deploy.commit?.author ?? null,
    environment: deploy.environment ?? project.environment,
    providerUrl: deploy.url ?? null,
  });

  await handleFailureAlert({
    projectId: project.id,
    projectName: project.name,
    provider: "render",
    status,
    branch: record.branch,
    commitSha: record.commitSha,
    providerUrl: record.providerUrl,
  });

  return NextResponse.json({ ok: true });
}
