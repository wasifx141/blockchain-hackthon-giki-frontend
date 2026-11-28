import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Logo } from "@/components/app/logo";

export function SiteNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/40 bg-background/90 md:bg-background/40 md:backdrop-blur-2xl md:backdrop-saturate-150">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-8 px-6 md:px-11">
        <Link to="/" aria-label="ChainPilot home"><Logo /></Link>
        <nav className="glass mx-auto hidden items-center gap-1.5 rounded-full border p-1.5 md:flex">
          {[["#how", "Method"], ["#chains", "Networks"], ["#security", "Security"], ["#customers", "Field notes"]].map(([h, l]) => (
            <a key={h} href={h} className="whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-semibold text-muted-foreground transition-colors hover:bg-card/70 hover:text-foreground">{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <Link to="/docs" className="hidden whitespace-nowrap rounded-md px-4 py-2 text-[15px] font-semibold text-muted-foreground hover:text-foreground sm:block">Docs</Link>
          <ThemeToggle />
          <Link to="/sign-in" className="hidden whitespace-nowrap rounded-md px-4 py-2 text-[15px] font-semibold text-muted-foreground hover:text-foreground sm:block">Sign in</Link>
          <Link to="/sign-up" className="group inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-4 text-[15px] font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground">
            Start building <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
          </Link>
        </div>
      </div>
    </header>
  );
}
