"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Integration = {
  id: string;
  provider: "vercel" | "render" | "github";
  providerAccountId: string | null;
  createdAt: string;
};

const providers: Integration["provider"][] = ["vercel", "render", "github"];

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<Integration["provider"]>("vercel");
  const [providerAccountId, setProviderAccountId] = useState("");
  const [token, setToken] = useState("");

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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const payload: Record<string, string> = {
      provider,
      token,
    };
    if (providerAccountId.trim()) {
      payload.providerAccountId = providerAccountId.trim();
    }
    const res = await fetch("/api/integrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      setError("Unable to save integration. Check the token and try again.");
    } else {
      setToken("");
      setProviderAccountId("");
      setLoading(true);
      const json = await fetchIntegrations();
      setIntegrations(json);
      setLoading(false);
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
            <h1 className="text-3xl font-semibold text-white">
              Integrations
            </h1>
          </div>
          <Link href="/dashboard" className="text-sm text-white/70">
            Back to dashboard
          </Link>
        </div>

        <Card className="border-panelBorder/60 bg-panel/70">
          <CardHeader>
            <CardTitle>Add integration</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleSubmit}>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">Provider</label>
                <select
                  value={provider}
                  onChange={(event) =>
                    setProvider(event.target.value as Integration["provider"])
                  }
                  className="h-10 rounded-2xl border border-panelBorder/60 bg-white/5 px-4 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {providers.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">Account label</label>
                <Input
                  placeholder="team-name or email (optional)"
                  value={providerAccountId}
                  onChange={(event) => setProviderAccountId(event.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm text-white/60">Token</label>
                <Input
                  type="password"
                  placeholder="Paste API token"
                  value={token}
                  onChange={(event) => setToken(event.target.value)}
                />
              </div>
              {error && <p className="text-sm text-red-300">{error}</p>}
              <Button type="submit" disabled={!token || submitting}>
                {submitting ? "Saving..." : "Save integration"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-panelBorder/60 bg-panel/70">
          <CardHeader>
            <CardTitle>Connected accounts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading && <p className="text-sm text-white/50">Loading...</p>}
            {!loading && integrations.length === 0 && (
              <p className="text-sm text-white/50">
                No integrations yet. Add your first token above.
              </p>
            )}
            {!loading &&
              integrations.map((integration) => (
                <div
                  key={integration.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-panelBorder/60 bg-white/5 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <Badge>{integration.provider}</Badge>
                    <div>
                      <p className="text-sm text-white">
                        {integration.providerAccountId || "default"}
                      </p>
                      <p className="text-xs text-white/40">{integration.id}</p>
                    </div>
                  </div>
                  <p className="text-xs text-white/40">
                    Added {new Date(integration.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
