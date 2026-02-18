import crypto from "crypto";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { extractPrNumber } from "@/lib/release-notes";

function verifySignature(rawBody: string, signature: string | null) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET ?? "";
  if (!secret || !signature) return false;
  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(rawBody, "utf8");
  const digest = `sha256=${hmac.digest("hex")}`;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");

  if (process.env.GITHUB_WEBHOOK_SECRET && !verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = request.headers.get("x-github-event");
  const payload = JSON.parse(rawBody);

  if (event === "push") {
    const repo = payload?.repository?.full_name as string | undefined;
    if (!repo) {
      return NextResponse.json({ ok: true });
    }
    const project = await prisma.project.findFirst({
      where: { repo },
    });
    if (!project) {
      return NextResponse.json({ ok: true });
    }
    const commits = payload.commits ?? [];
    await Promise.all(
      commits.map((commit: { id: string; message: string; author: { name: string }; timestamp: string }) =>
        prisma.commit.upsert({
          where: { projectId_sha: { projectId: project.id, sha: commit.id } },
          update: {
            message: commit.message,
            author: commit.author?.name ?? null,
            date: new Date(commit.timestamp),
            prNumber: extractPrNumber(commit.message),
          },
          create: {
            projectId: project.id,
            sha: commit.id,
            message: commit.message,
            author: commit.author?.name ?? null,
            date: new Date(commit.timestamp),
            prNumber: extractPrNumber(commit.message),
          },
        })
      )
    );
  }

  return NextResponse.json({ ok: true });
}
