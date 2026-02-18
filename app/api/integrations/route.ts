import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { integrationSchema } from "@/lib/validators";
import { encryptToken } from "@/lib/crypto";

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

  const integrations = await prisma.integration.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      provider: true,
      providerAccountId: true,
      createdAt: true,
    },
  });

  return NextResponse.json(integrations);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = integrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const encryptedToken = encryptToken(parsed.data.token);
  const providerAccountId = parsed.data.providerAccountId ?? null;

  const existing = providerAccountId
    ? await prisma.integration.findFirst({
        where: {
          userId: user.id,
          provider: parsed.data.provider,
          providerAccountId,
        },
      })
    : null;

  const integration =
    providerAccountId && existing
      ? await prisma.integration.update({
          where: { id: existing.id },
          data: { encryptedToken },
        })
      : await prisma.integration.create({
          data: {
            userId: user.id,
            provider: parsed.data.provider,
            encryptedToken,
            providerAccountId,
          },
        });

  return NextResponse.json({ id: integration.id });
}
