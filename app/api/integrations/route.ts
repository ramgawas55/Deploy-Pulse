import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { integrationSchema } from "@/lib/validators";
import { encryptToken } from "@/lib/crypto";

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

  const integration = await prisma.integration.upsert({
    where: {
      userId_provider: {
        userId: user.id,
        provider: parsed.data.provider,
      },
    },
    update: {
      encryptedToken,
      providerAccountId: parsed.data.providerAccountId,
    },
    create: {
      userId: user.id,
      provider: parsed.data.provider,
      encryptedToken,
      providerAccountId: parsed.data.providerAccountId,
    },
  });

  return NextResponse.json({ id: integration.id });
}
