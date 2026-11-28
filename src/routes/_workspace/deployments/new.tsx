import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Rocket, Wallet, ExternalLink, MessageSquareText, Lock, RotateCcw, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChainIcon } from "@/components/app/chain-icon";
import { IntegrationPack } from "@/components/app/integration-pack";
import { DeployPipeline, stages } from "@/components/app/deploy-pipeline";
import { chains, chainById, type ChainId } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_workspace/deployments/new")({
  head: () => ({
    meta: [
      { title: "Compile and deploy — ChainPilot" },
      { name: "description", content: "Compile your contract, pass every safety gate and deploy from your own wallet." },
      { property: "og:title", content: "Compile and deploy — ChainPilot" },
      { property: "og:description", content: "Compile your contract, pass every safety gate and deploy from your own wallet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CompileAndDeploy,
});

const draftPrompt = "An ERC721 ticket contract with a 10-ticket supply cap and fixed AVAX pricing for the Fuji Testnet.";
const draftSource = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract ConcertTickets is ERC721, Ownable {
    uint256 public constant MAX_SUPPLY = 10;
    uint256 public constant PRICE = 0.5 ether; // AVAX
    uint256 private _nextId;

    constructor() ERC721("Concert Tickets", "TIX") Ownable(msg.sender) {}

    function buy() external payable {
        require(_nextId < MAX_SUPPLY, "Sold out");
        require(msg.value == PRICE, "Wrong price");
        _safeMint(msg.sender, _nextId++);
    }

    function withdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}`;

// Time each automatic stage stays active before moving on (ms). Wallet confirm (index 5) waits for the user.
const durations = [400, 1600, 700, 2000, 900, 0, 2200, 1700];
const WALLET = 5;

function CompileAndDeploy() {
  const [name, setName] = useState("ConcertTickets");
  const [chain, setChain] = useState<ChainId>("avalanche");
  const [mainnet, setMainnet] = useState(false);
  const [ack, setAck] = useState(false);
  const [source, setSource] = useState(draftSource);
  const [stage, setStage] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const c = chainById(chain);
  const chainId = mainnet ? c.mainnetId : c.testnetId;
  const networkName = `${c.name} ${mainnet ? "Mainnet" : c.testnet}`;
  const locked = mainnet && !ack;

  useEffect(() => {
    if (!running || done || stage === WALLET) return;
    timer.current = setTimeout(() => {
      if (stage >= stages.length - 1) { setDone(true); setRunning(false); toast.success(`${name} is verified on ${networkName}`); }
      else setStage((s) => s + 1);
    }, durations[stage] ?? 800);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [running, stage, done, name, networkName]);

  const start = () => { setDone(false); setStage(1); setRunning(true); };
  const reset = () => { if (timer.current) clearTimeout(timer.current); setRunning(false); setDone(false); setStage(0); };
  const busy = running && !done;

  return (
    <div className="mx-auto max-w-5xl space-y-11 p-6 md:p-11">
      <div>
        <Link to="/deployments" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Deployments</Link>
        <h1 className="mt-4 font-display text-5xl leading-none text-foreground">Compile and deploy</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Compile through <code className="rounded-md border bg-muted px-2 py-0.5 font-mono text-xs text-foreground">POST /api/compile</code>, pass every safety gate, then deploy from your wallet.
          Success only after receipt, getCode and owner() checks. Testnets are preferred; mainnet stays locked until you acknowledge the risks.
        </p>
      </div>

      <DeployPipeline current={stage} done={done} />

      {stage === WALLET && running && (
        <div className="animate-fade-up glass mx-auto flex max-w-xl flex-col items-center gap-6 rounded-3xl border border-primary/30 p-8 text-center shadow-elevated sm:flex-row sm:text-left">
          <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
            <span className="absolute inset-0 animate-ping rounded-2xl bg-primary/20" />
            <Wallet className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground">Confirm in your wallet</p>
            <p className="text-sm text-muted-foreground">Deploy {name} to {networkName} · est. fee {mainnet ? "0.031" : "0.000"} AVAX</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={() => { reset(); toast.error("Signature rejected in wallet"); }}>Reject</Button>
            <Button size="sm" className="shadow-button" onClick={() => setStage(WALLET + 1)}>Confirm</Button>
          </div>
        </div>
      )}

      {done ? (
        <div className="space-y-6">
          <div className="animate-fade-up glass rounded-3xl border p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <ChainIcon chain={chain} size="lg" />
                <div>
                  <p className="font-medium text-foreground">{name} is live on {networkName}</p>
                  <button onClick={() => { void navigator.clipboard?.writeText("0x4E6b9D2f7C1a8E3d5B0c6F9a2D4e7B1c8A5f3E6d"); toast("Address copied"); }}
                    className="mt-0.5 inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground">
                    0x4E6b9D2f7C1a8E3d5B0c6F9a2D4e7B1c8A5f3E6d <Copy className="size-3" />
                  </button>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" size="sm" onClick={reset}><RotateCcw /> Deploy another</Button>
                <Button variant="outline" size="sm"><ExternalLink /> Explorer</Button>
                <Button size="sm" className="shadow-button" asChild><Link to="/deployments">View deployments</Link></Button>
              </div>
            </div>
          </div>
          <IntegrationPack contractName={name} />
        </div>
      ) : (
        <fieldset disabled={busy} className={cn("grid gap-8 transition-opacity lg:grid-cols-[minmax(0,1fr)_320px]", busy && "opacity-60")}>
          <div className="space-y-8">
            <div className="glass flex gap-4 rounded-2xl border p-6">
              <MessageSquareText className="mt-0.5 size-4 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">Draft from chat</p>
                <p className="mt-1 text-sm text-foreground">{draftPrompt}</p>
              </div>
              <Link to="/chat" className="ml-auto shrink-0 text-xs font-medium text-primary hover:underline">Edit in chat</Link>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="source">Solidity source</Label>
                <span className="font-mono text-[13px] text-muted-foreground">{source.split("\n").length} lines</span>
              </div>
              <div className="overflow-hidden rounded-2xl border border-ink-border bg-ink focus-within:border-primary/50">
                <div className="flex items-center gap-3 border-b border-ink-border px-4 py-3 font-mono text-xs text-ink-muted">
                  <span className="size-2 rounded-full bg-primary" /> {name || "Contract"}.sol
                </div>
                <textarea id="source" value={source} onChange={(e) => setSource(e.target.value)} spellCheck={false}
                  className="block h-[360px] w-full resize-y bg-transparent p-6 font-mono text-[12.5px] leading-[1.7] text-ink-foreground outline-hidden" />
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="glass space-y-6 rounded-2xl border p-7">
              <p className="text-xs font-medium text-muted-foreground">Contract</p>
              <div className="space-y-2">
                <Label htmlFor="name">Contract name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="h-10 font-mono" />
              </div>
              <div className="space-y-2">
                <Label>Network</Label>
                <Select value={chain} onValueChange={(v) => setChain(v as ChainId)}>
                  <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {chains.map((ch) => (
                      <SelectItem key={ch.id} value={ch.id}><span className="flex items-center gap-3"><ChainIcon chain={ch.id} size="sm" /> {ch.name}</span></SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-1.5 rounded-full border bg-muted/50 p-1.5 text-xs">
                {[false, true].map((m) => (
                  <button key={String(m)} type="button" onClick={() => { setMainnet(m); setAck(false); }}
                    className={cn("rounded-full py-2 transition-all", mainnet === m ? "bg-primary font-medium text-primary-foreground shadow-button" : "text-muted-foreground hover:text-foreground")}>
                    {m ? "Mainnet" : c.testnet}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="chainId">Target chain ID</Label>
                <Input id="chainId" value={chainId} readOnly className="h-10 font-mono" />
                <p className="text-xs text-muted-foreground">{networkName}</p>
              </div>
            </div>

            {mainnet && (
              <label className="animate-fade-up flex gap-4 rounded-2xl border border-warning/30 bg-warning-soft p-6 text-sm">
                <Checkbox checked={ack} onCheckedChange={(v) => setAck(v === true)} className="mt-0.5" />
                <span className="text-foreground">I understand mainnet deployments use real funds and can't be undone.</span>
              </label>
            )}

            <Button onClick={start} disabled={locked || busy || !name.trim()} className="h-11 w-full rounded-full bg-gradient-primary shadow-button active:scale-[0.98]">
              {locked ? <><Lock /> Mainnet locked</> : <><Rocket /> Compile & deploy</>}
            </Button>
          </aside>
        </fieldset>
      )}
    </div>
  );
}
