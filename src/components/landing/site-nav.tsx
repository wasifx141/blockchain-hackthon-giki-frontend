import { Link, useNavigate } from "@tanstack/react-router";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Logo } from "@/components/app/logo";

export function SiteNav() {
  const navigate = useNavigate();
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
          <InteractiveHoverButton
            text="Start building"
            onClick={() => navigate({ to: "/sign-up" })}
            className="h-9 w-40 whitespace-nowrap py-0 text-[15px] [&_svg]:size-4"
          />
        </div>
      </div>
    </header>
  );
}
