import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (parsed.data.providerIntegrationId) {
    const integration = await prisma.integration.findUnique({
      where: { id: parsed.data.providerIntegrationId },
    });
    if (!integration || integration.userId !== user.id) {
      return NextResponse.json({ error: "Invalid integration" }, { status: 400 });
    }
    if (integration.provider !== parsed.data.provider) {
      return NextResponse.json({ error: "Integration provider mismatch" }, { status: 400 });
    }
  }

  if (parsed.data.githubIntegrationId) {
    const integration = await prisma.integration.findUnique({
      where: { id: parsed.data.githubIntegrationId },
    });
    if (!integration || integration.userId !== user.id) {
      return NextResponse.json({ error: "Invalid GitHub integration" }, { status: 400 });
    }
    if (integration.provider !== "github") {
      return NextResponse.json({ error: "Integration provider mismatch" }, { status: 400 });
    }
  }

  const project = await prisma.project.create({
    data: {
      ...parsed.data,
      userId: user.id,
    },
  });

  return NextResponse.json(project);
}
