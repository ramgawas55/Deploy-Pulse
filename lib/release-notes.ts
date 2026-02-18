import type { Commit } from "@prisma/client";

type ReleaseGroups = {
  features: Commit[];
  fixes: Commit[];
  chores: Commit[];
  other: Commit[];
};

export function categorizeCommits(commits: Commit[]): ReleaseGroups {
  return commits.reduce<ReleaseGroups>(
    (acc, commit) => {
      const lower = commit.message.toLowerCase();
      if (lower.startsWith("feat:")) acc.features.push(commit);
      else if (lower.startsWith("fix:")) acc.fixes.push(commit);
      else if (
        lower.startsWith("chore:") ||
        lower.startsWith("docs:") ||
        lower.startsWith("refactor:")
      ) {
        acc.chores.push(commit);
      } else {
        acc.other.push(commit);
      }
      return acc;
    },
    { features: [], fixes: [], chores: [], other: [] }
  );
}

export function extractPrNumber(message: string) {
  const match = message.match(/\(#(\d+)\)/);
  return match ? Number(match[1]) : null;
}

export function renderReleaseNotes(commits: Commit[]) {
  const groups = categorizeCommits(commits);
  const lines: string[] = ["## Release Notes", ""];

  const appendGroup = (title: string, list: Commit[]) => {
    if (!list.length) return;
    lines.push(`### ${title}`);
    list.forEach((commit) => {
      const pr = extractPrNumber(commit.message);
      lines.push(
        `- ${commit.message.replace(/\s*\(#\d+\)/, "")}${
          pr ? ` (PR #${pr})` : ""
        }`
      );
    });
    lines.push("");
  };

  appendGroup("Features", groups.features);
  appendGroup("Fixes", groups.fixes);
  appendGroup("Chores", groups.chores);
  appendGroup("Other", groups.other);

  return lines.join("\n").trim();
}
