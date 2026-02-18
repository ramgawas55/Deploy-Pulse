type RequestInitWithRetry = RequestInit & {
  retries?: number;
  retryDelayMs?: number;
};

export async function fetchWithRetry(
  url: string,
  init: RequestInitWithRetry = {}
) {
  const { retries = 3, retryDelayMs = 800, ...options } = init;
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, options);
      if (response.status >= 500 && attempt < retries) {
        await new Promise((resolve) =>
          setTimeout(resolve, retryDelayMs * (attempt + 1))
        );
        continue;
      }
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) =>
          setTimeout(resolve, retryDelayMs * (attempt + 1))
        );
      }
    }
  }
  throw lastError ?? new Error("Request failed");
}
