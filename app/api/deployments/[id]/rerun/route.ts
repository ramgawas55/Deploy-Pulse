import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptToken } from "@/lib/crypto";
import { triggerVercelRedeploy } from "@/lib/vercel";
import { triggerRenderDeploy } from "@/lib/render";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const deployment = await prisma.deployment.findUnique({
    where: { id },
    include: { project: true },
  });

  if (!deployment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user || user.id !== deployment.project.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const project =
    deployment.project as typeof deployment.project & {
      providerIntegrationId?: string | null;
    };

  const integration = project.providerIntegrationId
    ? await prisma.integration.findUnique({
        where: { id: project.providerIntegrationId },
      })
    : await prisma.integration.findFirst({
        where: { userId: user.id, provider: deployment.provider },
      });

  if (!integration || integration.userId !== user.id) {
    return NextResponse.json({ error: "Missing integration" }, { status: 400 });
  }

  const token = decryptToken(integration.encryptedToken);

  if (deployment.provider === "vercel" && deployment.providerDeploymentId) {
    await triggerVercelRedeploy({
      deploymentId: deployment.providerDeploymentId,
      token,
    });
  }

  if (deployment.provider === "render" && deployment.project.providerServiceId) {
    await triggerRenderDeploy({
      serviceId: deployment.project.providerServiceId,
      token,
      clearCache: false,
    });
  }

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "deployment.rerun",
      metadata: {
        deploymentId: deployment.id,
        provider: deployment.provider,
      },
    },
  });

  return NextResponse.json({ ok: true });
}
