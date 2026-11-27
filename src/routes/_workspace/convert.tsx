import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRightLeft,
  Check,
  Copy,
  Loader2,
  Rocket,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import { CodeBlock } from "@/components/app/code-block";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { chains, type ChainId } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_workspace/convert")({
  head: () => ({
    meta: [
      { title: "Convert to another chain — ChainPilot" },
      {
        name: "description",
        content:
          "Paste Solidity, pick a from → to pair, and retarget the same source for gated deploy.",
      },
      { property: "og:title", content: "Convert to another chain — ChainPilot" },
      {
        property: "og:description",
        content:
          "Paste Solidity, pick a from → to pair, and retarget the same source for gated deploy.",
      },
    ],
  }),
  component: ConvertPage,
});

type Phase = "idle" | "analyzing" | "converting" | "done";

function guessContractName(source: string): string {
  const m = source.match(/\bcontract\s+([A-Za-z_][A-Za-z0-9_]*)/);
  return m?.[1] ?? "ConvertedContract";
}

function ConvertPage() {
  const navigate = useNavigate();
  const sourceOptions = chains;
  const defaultFrom = sourceOptions[0]?.id ?? "ethereum";

  const [fromChainId, setFromChainId] = useState<ChainId>(defaultFrom);
  const [toChainId, setToChainId] = useState<ChainId>(() => {
    const next = sourceOptions.find((c) => c.id !== defaultFrom);
    return next?.id ?? defaultFrom;
  });
  const [source, setSource] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [output, setOutput] = useState<string | null>(null);
  const [contractName, setContractName] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const targets = useMemo(
    () => sourceOptions.filter((c) => c.id !== fromChainId),
    [fromChainId, sourceOptions],
  );

  const toChain = targets.find((c) => c.id === toChainId) ?? sourceOptions.find((c) => c.id === toChainId);
  const fromChain = sourceOptions.find((c) => c.id === fromChainId);
  const busy = phase === "analyzing" || phase === "converting";

  function resetResult() {
    setErrors([]);
    setWarnings([]);
    setOutput(null);
    setContractName(null);
    setPhase("idle");
  }

  function handleFromChange(value: string) {
    const next = value as ChainId;
    setFromChainId(next);
    if (toChainId === next) {
      const alt = sourceOptions.find((c) => c.id !== next);
      if (alt) setToChainId(alt.id);
    }
    resetResult();
  }

  function handleToChange(value: string) {
    setToChainId(value as ChainId);
    resetResult();
  }

  async function handleConvert() {
    if (busy) return;
    setErrors([]);
    setWarnings([]);
    setOutput(null);
    setCopied(false);

    if (!source.trim()) {
      setErrors(["Paste a Solidity contract to convert."]);
      setPhase("idle");
      return;
    }
    if (!toChain || fromChainId === toChainId) {
      setErrors(["Choose a different target chain than the source."]);
      setPhase("idle");
      return;
    }
    if (!/\bcontract\s+[A-Za-z_]/.test(source)) {
      setErrors(["Could not find a Solidity contract declaration."]);
      setPhase("idle");
      return;
    }

    setPhase("analyzing");
    await new Promise((r) => setTimeout(r, 700));
    setPhase("converting");
    await new Promise((r) => setTimeout(r, 900));

    const name = guessContractName(source);
    const banner = `// ChainPilot retarget — ${fromChain?.name ?? fromChainId} → ${toChain.name} ${toChain.testnet}\n// Same Solidity source; deploy target updated for gated compile.\n`;
    setContractName(name);
    setOutput(`${banner}${source.trim()}\n`);
    setWarnings([
      "Dummy convert: source bytes unchanged. Wire /api/convert when backend is ready.",
    ]);
    setPhase("done");
    toast.success(`Retargeted to ${toChain.name}`, {
      description: "Same Solidity — ready to copy or deploy.",
    });
  }

  function handleCopy() {
    if (!output) return;
    void navigator.clipboard?.writeText(output).then(() => {
      setCopied(true);
      toast.message("Copied converted Solidity");
      setTimeout(() => setCopied(false), 1500);
    });
  }

  function handleDeploy() {
    if (!output) return;
    try {
      sessionStorage.setItem(
        "cp-deploy-draft",
        JSON.stringify({
          contractSource: output,
          contractName: contractName ?? "ConvertedContract",
          chainId: toChainId,
          conversionLocked: true,
        }),
      );
    } catch {
      /* ignore quota */
    }
    void navigate({ to: "/deployments/new" });
  }

  const statusLabel =
    phase === "analyzing"
      ? "Analyzing contract…"
      : phase === "converting"
        ? `Compiling for ${toChain?.name ?? "target"}…`
        : phase === "done"
          ? "Conversion ready"
          : null;

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 md:p-11">
      <PageHeader
        eyebrow="Multi-chain"
        title="Convert to another chain"
        description="Paste Solidity, pick a supported from → to pair. We retarget the same source — no AI rewrite — then hand off to gated deploy."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="convert-from">From</Label>
          <Select value={fromChainId} onValueChange={handleFromChange}>
            <SelectTrigger id="convert-from" className="w-full glass">
              <SelectValue placeholder="Source chain" />
            </SelectTrigger>
            <SelectContent>
              {sourceOptions.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} · {c.testnet}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="convert-to">To</Label>
          <Select value={toChainId} onValueChange={handleToChange}>
            <SelectTrigger id="convert-to" className="w-full glass">
              <SelectValue placeholder="Target chain" />
            </SelectTrigger>
            <SelectContent>
              {targets.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} · {c.testnet}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex min-h-[28rem] flex-col rounded-2xl border glass p-5 shadow-soft sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Source contract</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {fromChain?.name ?? "Source"} · paste Solidity
              </p>
            </div>
            <span className="font-mono text-[10px] text-muted-foreground">.sol</span>
          </div>
          <textarea
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              if (errors.length || output) resetResult();
            }}
            disabled={busy}
            spellCheck={false}
            placeholder={`// Paste your contract here\npragma solidity ^0.8.24;\n\ncontract MyContract is Ownable, Pausable, ReentrancyGuard {\n  …\n}`}
            className="min-h-0 flex-1 resize-none rounded-xl border border-input bg-ink/80 px-4 py-3 font-mono text-[12.5px] leading-relaxed text-ink-foreground outline-none ring-ring placeholder:text-ink-muted/50 focus:ring-2 disabled:opacity-60"
          />
        </section>

        <section className="relative flex min-h-[28rem] flex-col overflow-hidden rounded-2xl border glass p-5 shadow-soft sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Converted output</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {toChain?.name ?? "Target"} · same Solidity, new chain
              </p>
            </div>
            {output ? (
              <Button type="button" variant="ghost" size="sm" onClick={handleCopy} className="h-8">
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            ) : null}
          </div>

          <div className="relative min-h-0 flex-1">
            <AnimatePresence mode="wait">
              {busy ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-5 rounded-xl bg-ink/40"
                >
                  <div className="relative grid size-14 place-items-center">
                    <span className="absolute inset-0 animate-pulse rounded-full bg-primary/15" />
                    <Loader2 className="size-6 animate-spin text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">{statusLabel}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Deterministic retarget — source bytes unchanged
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="animate-blink size-1.5 rounded-full bg-primary"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </motion.div>
              ) : output ? (
                <motion.div
                  key="output"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="h-full overflow-y-auto"
                >
                  <CodeBlock
                    code={output}
                    filename={`${contractName ?? "Contract"}.sol`}
                    collapsedLines={18}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border/80 px-6 text-center"
                >
                  <ArrowRightLeft className="size-5 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Converted Solidity appears here after a successful run.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>

      {errors.length > 0 ? (
        <div
          role="alert"
          className="animate-fade-up rounded-2xl border border-destructive/35 bg-destructive/10 px-5 py-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div className="min-w-0 space-y-1.5">
              <p className="text-sm font-medium text-destructive">Cannot convert yet</p>
              <ul className="space-y-1">
                {errors.map((e) => (
                  <li key={e} className="text-sm leading-snug text-destructive/90">
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {warnings.length > 0 && phase === "done" ? (
        <ul className="space-y-1 px-1 text-xs text-muted-foreground">
          {warnings.slice(0, 4).map((w) => (
            <li key={w}>· {w}</li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          size="lg"
          disabled={busy || !source.trim() || !toChainId}
          onClick={() => void handleConvert()}
          className={cn("shadow-button", busy && "pointer-events-none")}
        >
          {busy ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {phase === "analyzing" ? "Analyzing…" : "Converting…"}
            </>
          ) : (
            <>
              <ArrowRightLeft className="size-4" />
              Convert
            </>
          )}
        </Button>

        <Button
          type="button"
          size="lg"
          variant="outline"
          disabled={!output || busy}
          onClick={handleDeploy}
          className="shadow-soft"
        >
          <Rocket className="size-4" />
          Deploy
        </Button>

        {phase === "done" && toChain ? (
          <p className="text-xs text-muted-foreground">
            Ready for {toChain.name}
            {contractName ? (
              <>
                {" · "}
                <span className="font-mono text-foreground">{contractName}</span>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}
