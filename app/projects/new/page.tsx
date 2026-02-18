"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Integration = {
  id: string;
  provider: "vercel" | "render" | "github";
  providerAccountId: string | null;
};

type ProjectPayload = {
  name: string;
  repo: string;
  provider: "vercel" | "render";
  providerProjectId?: string;
  providerServiceId?: string;
  environment: string;
  providerIntegrationId?: string;
  githubIntegrationId?: string;
};

export default function NewProjectPage() {
  const router = useRouter();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [repo, setRepo] = useState("");
  const [provider, setProvider] = useState<ProjectPayload["provider"]>("vercel");
  const [providerProjectId, setProviderProjectId] = useState("");
  const [providerServiceId, setProviderServiceId] = useState("");
  const [environment, setEnvironment] = useState("production");
  const [providerIntegrationId, setProviderIntegrationId] = useState("");
  const [githubIntegrationId, setGithubIntegrationId] = useState("");

  const fetchIntegrations = async () => {
    const res = await fetch("/api/integrations");
    if (res.ok) {
      const json = (await res.json()) as Integration[];
      return json;
    }
    return [];
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const json = await fetchIntegrations();
      if (!active) return;
      setIntegrations(json);
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const providerIntegrations = useMemo(
    () => integrations.filter((item) => item.provider === provider),
    [integrations, provider]
  );

  const githubIntegrations = useMemo(
    () => integrations.filter((item) => item.provider === "github"),
    [integrations]
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const payload: ProjectPayload = {
      name,
      repo,
      provider,
      environment,
    };
    if (providerProjectId.trim()) {
      payload.providerProjectId = providerProjectId.trim();
    }
    if (providerServiceId.trim()) {
      payload.providerServiceId = providerServiceId.trim();
    }
    if (providerIntegrationId) {
      payload.providerIntegrationId = providerIntegrationId;
    }
    if (githubIntegrationId) {
      payload.githubIntegrationId = githubIntegrationId;
    }

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setError("Unable to create project. Check the fields and try again.");
    } else {
      router.push("/dashboard");
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-white/40">
              DeployPulse
            </p>
            <h1 className="text-3xl font-semibold text-white">New Project</h1>
          </div>
          <Link href="/dashboard" className="text-sm text-white/70">
            Back to dashboard
          </Link>
        </div>

        <Card className="border-panelBorder/60 bg-panel/70">
          <CardHeader>
            <CardTitle>Project details</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleSubmit}>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">Project name</label>
                <Input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Marketing site"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">
                  GitHub repository
                </label>
                <Input
                  value={repo}
                  onChange={(event) => setRepo(event.target.value)}
                  placeholder="owner/repo"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">Provider</label>
                <select
                  value={provider}
                  onChange={(event) =>
                    setProvider(event.target.value as ProjectPayload["provider"])
                  }
                  className="h-10 rounded-2xl border border-panelBorder/60 bg-white/5 px-4 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <option value="vercel">vercel</option>
                  <option value="render">render</option>
                </select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">Environment</label>
                <Input
                  value={environment}
                  onChange={(event) => setEnvironment(event.target.value)}
                  placeholder="production"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">
                  Vercel project ID
                </label>
                <Input
                  value={providerProjectId}
                  onChange={(event) => setProviderProjectId(event.target.value)}
                  placeholder="prj_..."
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">
                  Render service ID
                </label>
                <Input
                  value={providerServiceId}
                  onChange={(event) => setProviderServiceId(event.target.value)}
                  placeholder="srv-..."
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">
                  Provider integration
                </label>
                <select
                  value={providerIntegrationId}
                  onChange={(event) => setProviderIntegrationId(event.target.value)}
                  className="h-10 rounded-2xl border border-panelBorder/60 bg-white/5 px-4 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <option value="">Auto (first available)</option>
                  {providerIntegrations.map((integration) => (
                    <option key={integration.id} value={integration.id}>
                      {integration.providerAccountId || integration.id}
                    </option>
                  ))}
                </select>
                {!loading && providerIntegrations.length === 0 && (
                  <div className="flex items-center gap-2 text-xs text-white/50">
                    <Badge>info</Badge>
                    No {provider} integrations found
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">
                  GitHub integration (for release notes)
                </label>
                <select
                  value={githubIntegrationId}
                  onChange={(event) => setGithubIntegrationId(event.target.value)}
                  className="h-10 rounded-2xl border border-panelBorder/60 bg-white/5 px-4 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <option value="">Auto (first available)</option>
                  {githubIntegrations.map((integration) => (
                    <option key={integration.id} value={integration.id}>
                      {integration.providerAccountId || integration.id}
                    </option>
                  ))}
                </select>
              </div>
              {error && <p className="text-sm text-red-300">{error}</p>}
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Create project"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
