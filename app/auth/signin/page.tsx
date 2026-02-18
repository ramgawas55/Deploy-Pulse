"use client";

import { signIn } from "next-auth/react";
import { Github } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-md rounded-2xl border border-panelBorder/70 bg-panel/80 p-8 text-center shadow-soft">
        <h1 className="text-2xl font-semibold text-white">Welcome back</h1>
        <p className="mt-2 text-sm text-white/60">
          Sign in with GitHub to access DeployPulse.
        </p>
        <Button
          className="mt-6 w-full"
          size="lg"
          onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
        >
          <Github size={18} />
          Continue with GitHub
        </Button>
      </div>
    </div>
  );
}
