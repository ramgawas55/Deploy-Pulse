import "dotenv/config";
import cron from "node-cron";

import { prisma } from "@/lib/prisma";
import { decryptToken } from "@/lib/crypto";
import { fetchVercelDeployments } from "@/lib/vercel";
import { fetchRenderDeployments } from "@/lib/render";
import { mapRenderStatus, mapVercelStatus } from "@/lib/deployment-mapper";
import { upsertDeployment } from "@/lib/deployment-store";
import { handleFailureAlert } from "@/lib/alerts";

async function pollVercel() {
  const projects = await prisma.project.findMany({
    where: { provider: "vercel", providerProjectId: { not: null } },
  });

  for (const project of projects) {
    const projectWithIntegration =
      project as typeof project & { providerIntegrationId?: string | null };
    const integration = projectWithIntegration.providerIntegrationId
      ? await prisma.integration.findUnique({
          where: { id: projectWithIntegration.providerIntegrationId },
        })
      : await prisma.integration.findFirst({
          where: { userId: project.userId, provider: "vercel" },
        });
    if (
      !integration ||
      integration.userId !== project.userId ||
      integration.provider !== "vercel" ||
      !project.providerProjectId
    ) {
      continue;
    }
    const token = decryptToken(integration.encryptedToken);
    const deployments = await fetchVercelDeployments({
      projectId: project.providerProjectId,
      token,
    });

    for (const deployment of deployments) {
      const status = mapVercelStatus(deployment.state);
      const startedAt = new Date(deployment.created);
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
    }
  }
}

async function pollRender() {
  const projects = await prisma.project.findMany({
    where: { provider: "render", providerServiceId: { not: null } },
  });

  for (const project of projects) {
    const projectWithIntegration =
      project as typeof project & { providerIntegrationId?: string | null };
    const integration = projectWithIntegration.providerIntegrationId
      ? await prisma.integration.findUnique({
          where: { id: projectWithIntegration.providerIntegrationId },
        })
      : await prisma.integration.findFirst({
          where: { userId: project.userId, provider: "render" },
        });
    if (
      !integration ||
      integration.userId !== project.userId ||
      integration.provider !== "render" ||
      !project.providerServiceId
    ) {
      continue;
    }
    const token = decryptToken(integration.encryptedToken);
    const deployments = await fetchRenderDeployments({
      serviceId: project.providerServiceId,
      token,
    });

    for (const deployment of deployments) {
      const status = mapRenderStatus(deployment.status);
      const startedAt = deployment.startedAt
        ? new Date(deployment.startedAt)
        : new Date();
      const finishedAt = deployment.finishedAt
        ? new Date(deployment.finishedAt)
        : null;

      const record = await upsertDeployment({
        projectId: project.id,
        provider: "render",
        providerDeploymentId: deployment.id,
        status,
        startedAt,
        finishedAt: finishedAt ?? undefined,
        durationSeconds:
          finishedAt && startedAt
            ? Math.round((finishedAt.getTime() - startedAt.getTime()) / 1000)
            : null,
        commitSha: deployment.commit?.id ?? null,
        branch: null,
        author: null,
        environment: deployment.environment ?? project.environment,
        providerUrl: null,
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
    }
  }
}

async function pollAll() {
  await pollVercel();
  await pollRender();
}

cron.schedule("*/5 * * * *", async () => {
  await pollAll();
});

pollAll();
