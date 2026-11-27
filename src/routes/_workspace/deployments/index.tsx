import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search, Plus, MoreHorizontal, ExternalLink, Pause, Play, Archive, Copy, Rocket, ShieldCheck, AlertTriangle, Hash, Link2, UserRound, MessageSquareText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { ChainIcon, ChainLabel } from "@/components/app/chain-icon";
import { EmptyState } from "@/components/app/empty-state";
import { IntegrationPack } from "@/components/app/integration-pack";
import { chainById, chainIdOf, deployments as seed, formatDate, shortAddress, type Deployment, type DeploymentStatus } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type Filter = "all" | DeploymentStatus;
const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" }, { id: "active", label: "Active" }, { id: "paused", label: "Paused" }, { id: "archived", label: "Archived" },
];

export const Route = createFileRoute("/_workspace/deployments/")({
  validateSearch: (search: Record<string, unknown>): { status?: Filter; q?: string } => {
    const s = search["status"];
    const q = search["q"];
    return {
      ...(typeof s === "string" && ["all", "active", "paused", "archived"].includes(s) ? { status: s as Filter } : {}),
      ...(typeof q === "string" && q ? { q } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Deployments — ChainPilot" },
      { name: "description", content: "Every contract you've deployed, with status, network and integration packs." },
      { property: "og:title", content: "Deployments — ChainPilot" },
      { property: "og:description", content: "Every contract you've deployed, with status, network and integration packs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DeploymentsPage,
});

function copy(value: string, label: string) {
  void navigator.clipboard?.writeText(value);
  toast.success(`${label} copied`, { description: value.length > 60 ? `${value.slice(0, 60)}…` : value });
}

function DeploymentsPage() {
  const { status = "all", q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [rows, setRows] = useState<Deployment[]>(seed);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Deployment | null>(null);

  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);

  const visible = useMemo(() => rows.filter((d) =>
    (status === "all" || d.status === status) &&
    (!q || `${d.name} ${d.address} ${d.type}`.toLowerCase().includes(q.toLowerCase()))), [rows, status, q]);

  const setStatus = (id: string, s: DeploymentStatus) => {
    setRows((r) => r.map((d) => (d.id === id ? { ...d, status: s } : d)));
    toast.success(`Contract ${s === "active" ? "resumed" : s}`);
  };

  const counts = (f: Filter) => (f === "all" ? rows.length : rows.filter((d) => d.status === f).length);

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-6 md:p-11">
      <PageHeader eyebrow="Registry"
        title="Deployments"
        description="Manage every contract you've shipped across networks."
        actions={<Button className="shadow-button" asChild><Link to="/deployments/new"><Plus /> New deployment</Link></Button>}
      />

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="inline-flex rounded-2xl border bg-muted/60 p-1.5">
          {filters.map((f) => (
            <button key={f.id} onClick={() => navigate({ search: (p) => ({ ...p, status: f.id }) })}
              className={cn("rounded-md px-4 py-2 text-sm transition-all", status === f.id ? "glass font-medium text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground")}>
              {f.label} <span className="ml-1 text-xs text-muted-foreground tabular-nums">{counts(f.id)}</span>
            </button>
          ))}
        </div>
        <div className="relative md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            aria-label="Search deployments"
            value={q}
            onChange={(e) => navigate({ search: (p) => ({ ...p, q: e.target.value }), replace: true })}
            placeholder="Search by name, type or address"
            className="h-9 w-full rounded-2xl border glass pl-12 pr-4 text-sm shadow-soft outline-hidden placeholder:text-muted-foreground focus:border-primary/40 focus:ring-3 focus:ring-primary/10"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border glass shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs font-medium text-muted-foreground">
                <th className="px-7 py-4 font-medium">Contract</th>
                <th className="px-6 py-4 font-medium">Network</th>
                <th className="px-6 py-4 font-medium">Address</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Deployed</th>
                <th className="px-6 py-4 text-right font-medium">Txs</th>
                <th className="w-12 px-6 py-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-7 py-6"><div className="flex items-center gap-4"><Skeleton className="size-7 rounded-full" /><div className="space-y-2"><Skeleton className="h-3.5 w-40" /><Skeleton className="h-3 w-20" /></div></div></td>
                      <td className="px-6"><Skeleton className="h-3.5 w-20" /></td>
                      <td className="px-6"><Skeleton className="h-3.5 w-28" /></td>
                      <td className="px-6"><Skeleton className="h-5 w-16 rounded-full" /></td>
                      <td className="px-6"><Skeleton className="h-3.5 w-20" /></td>
                      <td className="px-6"><Skeleton className="ml-auto h-3.5 w-10" /></td>
                      <td />
                    </tr>
                  ))
                : visible.map((d) => (
                    <tr key={d.id} onClick={() => setSelected(d)} className="cursor-pointer transition-colors hover:bg-muted/40">
                      <td className="px-7 py-5">
                        <div className="flex items-center gap-4">
                          <ChainIcon chain={d.chain} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 font-medium text-foreground">
                              {d.name}
                              {d.verified && <ShieldCheck className="size-3.5 text-primary" aria-label="Verified" />}
                            </div>
                            <div className="text-xs text-muted-foreground">{d.type}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6">
                        <div className="text-foreground">{chainById(d.chain).name}</div>
                        <div className="text-xs capitalize text-muted-foreground">{d.network}</div>
                      </td>
                      <td className="px-6 font-mono text-xs text-muted-foreground">{shortAddress(d.address)}</td>
                      <td className="px-6"><StatusBadge status={d.status} /></td>
                      <td className="px-6 text-muted-foreground">{formatDate(d.deployedAt)}</td>
                      <td className="px-6 text-right tabular-nums text-foreground">{d.txCount.toLocaleString("en-US")}</td>
                      <td className="px-6" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button aria-label={`Actions for ${d.name}`} className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"><MoreHorizontal className="size-4" /></button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-60">
                            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Copy</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => copy(d.address, "Contract address")}><Copy /> Contract address <span className="ml-auto font-mono text-[10px] text-muted-foreground">{shortAddress(d.address)}</span></DropdownMenuItem>
                            <DropdownMenuItem onClick={() => copy(d.txHash, "Transaction hash")}><Hash /> Transaction hash <span className="ml-auto font-mono text-[10px] text-muted-foreground">{shortAddress(d.txHash)}</span></DropdownMenuItem>
                            <DropdownMenuItem onClick={() => copy(String(chainIdOf(d)), "Chain ID")}><Link2 /> Chain ID <span className="ml-auto font-mono text-[10px] text-muted-foreground">{chainIdOf(d)}</span></DropdownMenuItem>
                            <DropdownMenuItem onClick={() => copy(d.deployer, "Deployer address")}><UserRound /> Deployer address <span className="ml-auto font-mono text-[10px] text-muted-foreground">{shortAddress(d.deployer)}</span></DropdownMenuItem>
                            <DropdownMenuItem onClick={() => copy(d.prompt, "AI prompt")}><MessageSquareText /> AI prompt</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setSelected(d)}><ExternalLink /> View details</DropdownMenuItem>
                            {d.status === "active" && <DropdownMenuItem onClick={() => setStatus(d.id, "paused")}><Pause /> Pause contract</DropdownMenuItem>}
                            {d.status === "paused" && <DropdownMenuItem onClick={() => setStatus(d.id, "active")}><Play /> Resume contract</DropdownMenuItem>}
                            {d.status !== "archived" && <DropdownMenuItem onClick={() => setStatus(d.id, "archived")}><Archive /> Archive</DropdownMenuItem>}
                            {d.status === "archived" && <DropdownMenuItem onClick={() => setStatus(d.id, "active")}><Play /> Restore</DropdownMenuItem>}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
        {!loading && visible.length === 0 && (
          <EmptyState
            className="m-5 border-dashed"
            icon={q ? Search : Rocket}
            title={q ? "No contracts match your search" : `No ${status} contracts`}
            description={q ? "Try a different name, type or address." : "Contracts with this status will appear here."}
            action={<Button variant="outline" size="sm" onClick={() => navigate({ search: {} })}>Clear filters</Button>}
          />
        )}
      </div>

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-4">
                  <ChainIcon chain={selected.chain} size="lg" />
                  <div>
                    <SheetTitle>{selected.name}</SheetTitle>
                    <SheetDescription>{selected.type} on {chainById(selected.chain).name} {selected.network}</SheetDescription>
                  </div>
                </div>
              </SheetHeader>
              <div className="space-y-7 px-6 pb-8">
                <dl className="grid grid-cols-2 gap-6 rounded-2xl border bg-muted/30 p-6 text-sm">
                  <div className="col-span-2"><dt className="text-xs text-muted-foreground">Contract address</dt><dd className="mt-0.5 break-all font-mono text-xs text-foreground">{selected.address}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Status</dt><dd className="mt-1"><StatusBadge status={selected.status} /></dd></div>
                  <div><dt className="text-xs text-muted-foreground">Network</dt><dd className="mt-1"><ChainLabel chain={selected.chain} /></dd></div>
                  <div><dt className="text-xs text-muted-foreground">Transactions</dt><dd className="mt-0.5 font-medium tabular-nums text-foreground">{selected.txCount.toLocaleString("en-US")}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Deploy cost</dt><dd className="mt-0.5 font-medium text-foreground">{selected.gasUsed}</dd></div>
                </dl>
                {!selected.verified && (
                  <div className="flex gap-4 rounded-2xl border border-warning/30 bg-warning-soft p-6 text-sm">
                    <AlertTriangle className="size-4 shrink-0 text-warning" />
                    <div>
                      <p className="font-medium text-foreground">Source not verified</p>
                      <p className="mt-0.5 text-muted-foreground">Verify on the explorer so users can read your code.</p>
                      <Button size="sm" variant="outline" className="mt-3" onClick={() => toast.success("Verification submitted")}>Verify now</Button>
                    </div>
                  </div>
                )}
                <IntegrationPack contractName={selected.name} />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
