import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell, Divider, SocialButtons } from "@/components/landing/auth-shell";

export const Route = createFileRoute("/sign-up")({
  head: () => ({
    meta: [
      { title: "Create account — ChainPilot" },
      { name: "description", content: "Start deploying on free testnets in minutes." },
      { property: "og:title", content: "Create account — ChainPilot" },
      { property: "og:description", content: "Start deploying on free testnets in minutes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isUp = true as boolean;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "");
    const pw = String(f.get("password") ?? "");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (pw.length < 8) return setError("Password must be at least 8 characters.");
    setError("");
    setLoading(true);
    setTimeout(() => void navigate({ to: "/dashboard" }), 900);
  };

  return (
    <AuthShell>
      <h1 className="font-display text-5xl leading-none text-foreground">Create your account</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Start deploying on free testnets in minutes.</p>
      <div className="mt-8"><SocialButtons /></div>
      <Divider />
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {isUp && (
          <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" name="name" placeholder="Aisha Rahman" className="h-10" /></div>
        )}
        <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" placeholder="you@company.com" className="h-10" aria-invalid={!!error} /></div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            {!isUp && <a href="#" className="text-xs font-medium text-primary hover:underline">Forgot password?</a>}
          </div>
          <Input id="password" name="password" type="password" placeholder={isUp ? "At least 8 characters" : "••••••••"} className="h-10" aria-invalid={!!error} />
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={loading} className="h-10 w-full bg-gradient-primary shadow-button active:scale-[0.99]">
          {loading && <Loader2 className="animate-spin" />} {loading ? "Please wait…" : "Create account"}
        </Button>
      </form>
      {isUp && <p className="mt-4 text-xs text-muted-foreground">By creating an account you agree to our <a href="#" className="underline">Terms</a> and <a href="#" className="underline">Privacy Policy</a>.</p>}
      <p className="mt-8 text-sm text-muted-foreground">
        {isUp ? "Already have an account? " : "New to ChainPilot? "}
        <Link to={isUp ? "/sign-in" : "/sign-up"} className="font-medium text-primary hover:underline">{isUp ? "Sign in" : "Create an account"}</Link>
      </p>
    </AuthShell>
  );
}
