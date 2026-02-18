import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().min(2),
  repo: z.string().min(3),
  provider: z.enum(["vercel", "render"]),
  providerProjectId: z.string().optional(),
  providerServiceId: z.string().optional(),
  providerIntegrationId: z.string().optional(),
  githubIntegrationId: z.string().optional(),
  environment: z.string().min(2),
});

export const integrationSchema = z.object({
  provider: z.enum(["vercel", "render", "github"]),
  token: z.string().min(10),
  providerAccountId: z.string().optional(),
});
