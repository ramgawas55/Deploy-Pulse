import type { DeploymentStatus, Provider } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { sendTelegramAlert } from "@/lib/telegram";
import { providerLabel } from "@/lib/deployment-mapper";

export async function handleFailureAlert(params: {
  projectId: string;
  projectName: string;
  provider: Provider;
  status: DeploymentStatus;
  branch?: string | null;
  commitSha?: string | null;
  providerUrl?: string | null;
}) {
  if (params.status !== "failed") return;

  const message = [
    `DeployPulse Alert`,
    `Project: ${params.projectName}`,
    `Provider: ${providerLabel(params.provider)}`,
    `Status: ${params.status}`,
    `Branch: ${params.branch ?? "unknown"}`,
    `Commit: ${params.commitSha ?? "unknown"}`,
    `Link: ${params.providerUrl ?? "N/A"}`,
  ].join("\n");

  await sendTelegramAlert(message);

  await prisma.notification.create({
    data: {
      projectId: params.projectId,
      status: params.status,
      provider: params.provider,
      branch: params.branch ?? null,
      commitSha: params.commitSha ?? null,
      message,
      channel: "telegram",
    },
  });
}
