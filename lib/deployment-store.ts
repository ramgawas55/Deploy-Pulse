import type { DeploymentStatus, Provider } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { renderReleaseNotes, extractPrNumber } from "@/lib/release-notes";
import { fetchCommitRange } from "@/lib/github";
import { decryptToken } from "@/lib/crypto";

export async function upsertDeployment(params: {
  projectId: string;
  provider: Provider;
  providerDeploymentId?: string | null;
  status: DeploymentStatus;
  startedAt?: Date | null;
  finishedAt?: Date | null;
  durationSeconds?: number | null;
  commitSha?: string | null;
  branch?: string | null;
  author?: string | null;
  environment: string;
  providerUrl?: string | null;
}) {
  const deployment = params.providerDeploymentId
    ? await prisma.deployment.upsert({
        where: {
          provider_providerDeploymentId: {
            provider: params.provider,
            providerDeploymentId: params.providerDeploymentId,
          },
        },
        update: {
          status: params.status,
          startedAt: params.startedAt,
          finishedAt: params.finishedAt,
          durationSeconds: params.durationSeconds,
          commitSha: params.commitSha,
          branch: params.branch,
          author: params.author,
          environment: params.environment,
          providerUrl: params.providerUrl,
        },
        create: {
          projectId: params.projectId,
          provider: params.provider,
          providerDeploymentId: params.providerDeploymentId,
          status: params.status,
          startedAt: params.startedAt,
          finishedAt: params.finishedAt,
          durationSeconds: params.durationSeconds,
          commitSha: params.commitSha,
          branch: params.branch,
          author: params.author,
          environment: params.environment,
          providerUrl: params.providerUrl,
        },
      })
    : await prisma.deployment.create({
        data: {
          projectId: params.projectId,
          provider: params.provider,
          providerDeploymentId: null,
          status: params.status,
          startedAt: params.startedAt,
          finishedAt: params.finishedAt,
          durationSeconds: params.durationSeconds,
          commitSha: params.commitSha,
          branch: params.branch,
          author: params.author,
          environment: params.environment,
          providerUrl: params.providerUrl,
        },
      });

  if (params.commitSha) {
    const commit = await prisma.commit.findFirst({
      where: { projectId: params.projectId, sha: params.commitSha },
    });
    if (commit) {
      await prisma.commit.update({
        where: { id: commit.id },
        data: { deploymentId: deployment.id },
      });
      const previousSuccess = await prisma.deployment.findFirst({
        where: {
          projectId: params.projectId,
          status: "success",
          createdAt: { lt: deployment.createdAt },
        },
        orderBy: { createdAt: "desc" },
      });
      const commits = await prisma.commit.findMany({
        where: {
          projectId: params.projectId,
          date: {
            gt: previousSuccess?.finishedAt ?? new Date(0),
            lte: commit.date,
          },
        },
        orderBy: { date: "asc" },
      });

      let releaseNotes = renderReleaseNotes(commits.length ? commits : [commit]);

      const project = await prisma.project.findUnique({
        where: { id: params.projectId },
      });
      const projectWithIntegrations =
        project as typeof project & { githubIntegrationId?: string | null };
      const githubIntegration = projectWithIntegrations?.githubIntegrationId
        ? await prisma.integration.findUnique({
            where: { id: projectWithIntegrations.githubIntegrationId },
          })
        : await prisma.integration.findFirst({
            where: { userId: project?.userId ?? "", provider: "github" },
          });

      if (project?.repo && githubIntegration && previousSuccess?.commitSha) {
        try {
          const token = decryptToken(githubIntegration.encryptedToken);
          const range = await fetchCommitRange({
            repo: project.repo,
            base: previousSuccess.commitSha,
            head: params.commitSha,
            token,
          });
          const mapped = await Promise.all(
            range.map((item) =>
              prisma.commit.upsert({
                where: {
                  projectId_sha: { projectId: params.projectId, sha: item.sha },
                },
                update: {
                  message: item.commit.message,
                  author: item.commit.author?.name ?? null,
                  date: new Date(item.commit.author?.date ?? new Date().toISOString()),
                  prNumber: extractPrNumber(item.commit.message),
                },
                create: {
                  projectId: params.projectId,
                  sha: item.sha,
                  message: item.commit.message,
                  author: item.commit.author?.name ?? null,
                  date: new Date(item.commit.author?.date ?? new Date().toISOString()),
                  prNumber: extractPrNumber(item.commit.message),
                },
              })
            )
          );
          releaseNotes = renderReleaseNotes(mapped);
        } catch {
          releaseNotes = releaseNotes;
        }
      }
      await prisma.deployment.update({
        where: { id: deployment.id },
        data: { releaseNotes },
      });
    }
  }

  return deployment;
}
