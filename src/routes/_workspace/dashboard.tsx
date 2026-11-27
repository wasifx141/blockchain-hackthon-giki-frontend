import { createFileRoute, Link } from "@tanstack/react-router";
import { Rocket, Activity as ActivityIcon, Fuel, Layers, Plus, ArrowRight, MessageSquareText } from "lucide-react";
import { activityIcon } from "@/components/app/activity-icon";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { StatusBadge } from "@/components/app/status-badge";
import { ChainIcon } from "@/components/app/chain-icon";
import { activity, chainById, deployments, formatDate, formatDateTime, shortAddress, weeklyDeploys } from "@/lib/mock-data";

export const Route = createFileRoute("/_workspace/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — ChainPilot" },
      { name: "description", content: "Overview of your smart contract deployments and activity." },
      { property: "og:title", content: "Dashboard — ChainPilot" },
      { property: "og:description", content: "Overview of your smart contract deployments and activity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const chartConfig = { txs: { label: "Transactions", color: "var(--chart-1)" } } satisfies ChartConfig;


function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-11 p-6 md:p-11">
      <PageHeader
        eyebrow="Lumen Studio · Overview"
        title="Good evening, Aisha"
        description="Here's what's happening across your contracts this week."
        actions={
          <>
            <Button variant="outline" asChild><Link to="/chat"><MessageSquareText /> Ask AI</Link></Button>
            <Button className="shadow-button" asChild><Link to="/deployments/new"><Plus /> New deployment</Link></Button>
          </>
        }
      />

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active contracts" value="5" delta="+2" icon={Layers} />
        <StatCard label="Total deployments" value="42" delta="+12%" icon={Rocket} delay={60} />
        <StatCard label="Gas spent (ETH · 30d)" value="0.051" delta="-18%" icon={Fuel} positive={false} delay={120} spark={[9, 8, 7, 7, 5, 6, 4]} />
        <StatCard label="Contract interactions" value="20,213" delta="+24%" icon={ActivityIcon} delay={180} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border glass p-7 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="eyebrow text-foreground!">Contract interactions</h2>
              <p className="text-xs text-muted-foreground">Last 7 days, all networks</p>
            </div>
            <span className="font-display text-4xl leading-none tabular-nums text-foreground">8,920</span>
          </div>
          <ChartContainer config={chartConfig} className="mt-4 h-[240px] w-full">
            <AreaChart data={weeklyDeploys} margin={{ left: 0, right: 4, top: 8 }}>
              <defs>
                <linearGradient id="fillTx" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-txs)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--color-txs)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} width={48} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area type="monotone" dataKey="txs" stroke="var(--color-txs)" strokeWidth={2} fill="url(#fillTx)" />
            </AreaChart>
          </ChartContainer>
        </section>

        <section className="rounded-2xl border glass p-7 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="eyebrow text-foreground!">Recent activity</h2>
            <Link to="/history" className="text-xs font-medium text-primary hover:underline">View all</Link>
          </div>
          <ol className="mt-4 space-y-6">
            {activity.slice(0, 5).map((a) => {
              const Icon = activityIcon[a.kind];
              return (
                <li key={a.id} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><Icon className="size-4" /></span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{a.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{a.detail} · {formatDateTime(a.at)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <section className="rounded-2xl border glass shadow-soft">
        <div className="flex items-center justify-between border-b px-7 py-6">
          <div>
            <h2 className="eyebrow text-foreground!">Recent deployments</h2>
            <p className="text-xs text-muted-foreground">Your latest contracts across every network</p>
          </div>
          <Button variant="ghost" size="sm" asChild><Link to="/deployments">All deployments <ArrowRight /></Link></Button>
        </div>
        <ul className="divide-y">
          {deployments.slice(0, 5).map((d) => (
            <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 px-7 py-5 transition-colors hover:bg-muted/40 sm:grid-cols-[minmax(0,2fr)_1fr_1fr_auto]">
              <div className="flex min-w-0 items-center gap-4">
                <ChainIcon chain={d.chain} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{d.name}</p>
                  <p className="truncate font-mono text-xs text-muted-foreground">{shortAddress(d.address)}</p>
                </div>
              </div>
              <span className="hidden text-sm text-muted-foreground sm:block">{d.type} · {chainById(d.chain).name}</span>
              <span className="hidden text-sm text-muted-foreground sm:block">{formatDate(d.deployedAt)}</span>
              <StatusBadge status={d.status} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
