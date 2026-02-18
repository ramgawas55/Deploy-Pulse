import type { DeploymentStatus, Provider } from "@prisma/client";
import type { RenderDeployment } from "@/lib/render";
import type { VercelDeployment } from "@/lib/vercel";

export function mapVercelStatus(state: VercelDeployment["state"]): DeploymentStatus {
  switch (state) {
    case "QUEUED":
      return "queued";
    case "BUILDING":
      return "building";
    case "READY":
      return "success";
    case "ERROR":
      return "failed";
    case "CANCELED":
      return "canceled";
    default:
      return "failed";
  }
}

export function mapRenderStatus(status: RenderDeployment["status"]): DeploymentStatus {
  switch (status) {
    case "created":
      return "queued";
    case "build_in_progress":
      return "building";
    case "live":
      return "success";
    case "failed":
      return "failed";
    case "canceled":
      return "canceled";
    default:
      return "failed";
  }
}

export function providerLabel(provider: Provider) {
  return provider === "vercel" ? "Vercel" : provider === "render" ? "Render" : "GitHub";
}
