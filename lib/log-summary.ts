export type LogsSummary = {
  errorLines: string[];
  warningCount: number;
  importantLines: string[];
  rootCauseGuess: string;
};

const errorPatterns = [/error/i, /failed/i, /exception/i, /panic/i];
const warningPatterns = [/warn/i, /deprecated/i, /timeout/i];

export function summarizeLogs(raw: string): LogsSummary {
  const lines = raw.split("\n").map((line) => line.trim());
  const errorLines = lines.filter((line) =>
    errorPatterns.some((pattern) => pattern.test(line))
  );
  const warningCount = lines.filter((line) =>
    warningPatterns.some((pattern) => pattern.test(line))
  ).length;
  const importantLines = lines
    .filter((line) => line.length > 0)
    .filter((line) =>
      /(error|failed|exception|warn|warning|timeout)/i.test(line)
    )
    .slice(-50);

  const rootCauseGuess =
    errorLines.find((line) => /dependency|module not found/i.test(line)) ??
    errorLines.find((line) => /auth|token|permission|forbidden/i.test(line)) ??
    errorLines.find((line) => /timeout|timed out/i.test(line)) ??
    errorLines[0] ??
    "No obvious root cause found.";

  return {
    errorLines: errorLines.slice(0, 20),
    warningCount,
    importantLines,
    rootCauseGuess,
  };
}
