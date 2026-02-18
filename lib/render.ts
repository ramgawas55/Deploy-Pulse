import { fetchWithRetry } from "@/lib/http";

export type RenderDeployment = {
  id: string;
  commit?: { id: string; message: string; createdAt: string };
  status: "created" | "build_in_progress" | "live" | "failed" | "canceled";
  startedAt?: string;
  finishedAt?: string;
  updatedAt?: string;
  environment?: string;
};

export async function fetchRenderDeployments(params: {
  serviceId: string;
  token: string;
}) {
  const response = await fetchWithRetry(
    `https://api.render.com/v1/services/${params.serviceId}/deploys`,
    {
      headers: {
        Authorization: `Bearer ${params.token}`,
      },
    }
  );
  if (!response.ok) {
    throw new Error(`Render API error: ${response.status}`);
  }
  return (await response.json()) as RenderDeployment[];
}

export async function triggerRenderDeploy(params: {
  serviceId: string;
  token: string;
  clearCache?: boolean;
}) {
  const response = await fetchWithRetry(
    `https://api.render.com/v1/services/${params.serviceId}/deploys`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        clearCache: params.clearCache ?? false,
      }),
    }
  );
  if (!response.ok) {
    throw new Error(`Render deploy error: ${response.status}`);
  }
  return response.json();
}
