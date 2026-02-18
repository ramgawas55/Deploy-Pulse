import { fetchWithRetry } from "@/lib/http";

export type VercelDeployment = {
  uid: string;
  name: string;
  url: string;
  state: "QUEUED" | "BUILDING" | "READY" | "ERROR" | "CANCELED";
  created: number;
  buildingAt?: number;
  ready?: number;
  meta?: {
    githubCommitSha?: string;
    githubCommitRef?: string;
    githubCommitAuthorLogin?: string;
  };
  target?: string;
};

export async function fetchVercelDeployments(params: {
  projectId: string;
  token: string;
}) {
  const response = await fetchWithRetry(
    `https://api.vercel.com/v6/deployments?projectId=${params.projectId}`,
    {
      headers: {
        Authorization: `Bearer ${params.token}`,
      },
    }
  );
  if (!response.ok) {
    throw new Error(`Vercel API error: ${response.status}`);
  }
  const data = (await response.json()) as { deployments: VercelDeployment[] };
  return data.deployments;
}

export async function triggerVercelRedeploy(params: {
  deploymentId: string;
  token: string;
}) {
  const response = await fetchWithRetry(
    `https://api.vercel.com/v13/deployments/${params.deploymentId}/redeploy`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.token}`,
      },
    }
  );
  if (!response.ok) {
    throw new Error(`Vercel redeploy error: ${response.status}`);
  }
  return response.json();
}
