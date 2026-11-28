import { ThemeToggle } from "./theme-toggle";
import { Link, useRouterState } from "@tanstack/react-router";
import { Search, Bell, ChevronDown, User, CreditCard, LogOut, ChevronRight } from "lucide-react";
import { useState } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { chains, type ChainId } from "@/lib/mock-data";
import { ChainIcon } from "./chain-icon";
import { WalletButton } from "./wallet-button";

const titles: Record<string, string> = {
  dashboard: "Dashboard", chat: "Chat", docs: "Docs", simulate: "Simulation", deployments: "Deployments", history: "History", settings: "Settings", new: "New deployment",
};

export function AppTopbar() {
  const [network, setNetwork] = useState<ChainId>("base");
  const current = chains.find((c) => c.id === network) ?? chains[0]!;
  const path = useRouterState({ select: (r) => r.location.pathname });
  const crumbs = path.split("/").filter(Boolean);

  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 shadow-sm md:bg-background/55 md:backdrop-blur-2xl md:backdrop-saturate-150">
      <div className="flex h-14 items-center gap-4 px-4 md:px-7">
        <SidebarTrigger className="size-8 text-muted-foreground hover:text-foreground" />
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">Lumen Studio</span>
          {crumbs.map((c, i) => (
            <span key={c} className="flex min-w-0 items-center gap-2">
              <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground/60 sm:block" />
              <span className={i === crumbs.length - 1 ? "truncate font-medium text-foreground" : "truncate text-muted-foreground"}>{titles[c] ?? c}</span>
            </span>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button className="hidden h-8 items-center gap-3 rounded-full border px-4 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground md:inline-flex">
            <Search className="size-3.5" /> Search
            <kbd className="ml-3 font-mono text-[12px] text-muted-foreground/70">⌘K</kbd>
          </button>
          <ThemeToggle />
          <button aria-label="Notifications" className="relative grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
            <Bell className="size-4" />
            <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary ring-2 ring-background" />
          </button>
          <div className="mx-1 hidden h-5 w-px bg-border sm:block" />
          <div className="flex items-center rounded-full border bg-card/60 p-0.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button aria-label="Network" className="hidden h-7 items-center gap-2 rounded-full pl-1.5 pr-3 text-xs text-foreground transition-colors hover:bg-accent sm:inline-flex">
                  <ChainIcon chain={current.id} size="sm" />
                  {current.name}
                  <ChevronDown className="size-3 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Switch network</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={network} onValueChange={(v) => setNetwork(v as ChainId)}>
                  {chains.map((c) => (
                    <DropdownMenuRadioItem key={c.id} value={c.id} className="gap-3">
                      <ChainIcon chain={c.id} size="sm" /> <span className="flex-1">{c.name}</span>
                      <span className="font-mono text-[12px] text-muted-foreground">{c.mainnetId}</span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <span className="mx-0.5 hidden h-4 w-px bg-border sm:block" />
            <WalletButton />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button aria-label="Account" className="ml-1 grid size-8 place-items-center rounded-full bg-gradient-primary text-[13px] font-semibold text-primary-foreground">AR</button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="text-sm font-medium text-foreground">Aisha Rahman</div>
                <div className="text-xs text-muted-foreground">aisha@lumenstudio.xyz</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link to="/settings"><User /> Profile</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link to="/settings"><CreditCard /> Billing</Link></DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link to="/sign-in"><LogOut /> Sign out</Link></DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
