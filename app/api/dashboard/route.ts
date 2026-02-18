import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  calculateAverageBuildTime,
  calculateMttr,
  calculateSuccessRate,
} from "@/lib/metrics";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    include: {
      deployments: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const deployments24h = await prisma.deployment.count({
    where: { project: { userId: user.id }, createdAt: { gte: since24h } },
  });

  const recentDeployments = await prisma.deployment.findMany({
    where: { project: { userId: user.id }, createdAt: { gte: since7d } },
  });

  const averageBuildTime = calculateAverageBuildTime(recentDeployments);
  const successRate = calculateSuccessRate(recentDeployments);
  const mttr = calculateMttr(recentDeployments);

  return NextResponse.json({
    metrics: {
      deployments24h,
      successRate,
      averageBuildTime,
      mttr,
    },
    projects: projects.map((project: (typeof projects)[number]) => ({
      id: project.id,
      name: project.name,
      provider: project.provider,
      environment: project.environment,
      lastDeployment: project.deployments[0] ?? null,
    })),
  });
}
