import { fetchWithRetry } from "@/lib/http";

export type GitHubCommit = {
  sha: string;
  commit: {
    message: string;
    author: { name: string; date: string };
  };
  author?: { login: string };
};

export async function fetchCommitRange(params: {
  repo: string;
  base: string;
  head: string;
  token: string;
}) {
  const response = await fetchWithRetry(
    `https://api.github.com/repos/${params.repo}/compare/${params.base}...${params.head}`,
    {
      headers: {
        Authorization: `Bearer ${params.token}`,
        Accept: "application/vnd.github+json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  const data = (await response.json()) as { commits: GitHubCommit[] };
  return data.commits;
}
