import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const [light, setLight] = useState(false);
  useEffect(() => { setLight(document.documentElement.classList.contains("light")); }, []);
  const toggle = () => {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    try { localStorage.setItem("cp-theme", next ? "light" : "dark"); } catch { /* ignore */ }
  };
  return (
    <button type="button" onClick={toggle} aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      className={cn("relative grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground", className)}>
      <Sun className={cn("size-4 transition-all duration-500", light ? "rotate-0 scale-100" : "-rotate-90 scale-0")} />
      <Moon className={cn("absolute size-4 transition-all duration-500", light ? "rotate-90 scale-0" : "rotate-0 scale-100")} />
    </button>
  );
}
