import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Plus, Sparkles, ShieldCheck, Rocket, Paperclip, Coins, Image, Users, Lock, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CodeBlock } from "@/components/app/code-block";
import { LogoMark } from "@/components/app/logo";
import { conversations, sampleContract } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_workspace/chat")({
  head: () => ({
    meta: [
      { title: "AI Chat — ChainPilot" },
      { name: "description", content: "Describe a smart contract and ChainPilot writes, explains and deploys it." },
      { property: "og:title", content: "AI Chat — ChainPilot" },
      { property: "og:description", content: "Describe a smart contract and ChainPilot writes, explains and deploys it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

type Msg = { id: number; role: "user" | "ai"; text: string; contract?: boolean };

const initial: Msg[] = [
  { id: 1, role: "user", text: "I want an NFT membership pass for my design studio. 5,000 max, 0.02 ETH mint, and 5% royalties to our treasury." },
  { id: 2, role: "ai", text: "Here's an ERC-721 contract built on audited OpenZeppelin libraries. It caps supply at 5,000, charges 0.02 ETH per mint and pays 5% royalties via ERC-2981 to the address you set at deploy time.", contract: true },
];

const suggestions = [
  { icon: Coins, text: "ERC-20 token with a fixed supply and burn" },
  { icon: Image, text: "NFT collection with allowlist minting" },
  { icon: Users, text: "Split payments between 3 collaborators" },
  { icon: Lock, text: "Token vesting with a 12-month cliff" },
];

function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>(initial);
  const [active, setActive] = useState("c1");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, typing]);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { id: Date.now(), role: "user", text }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { id: Date.now() + 1, role: "ai", text: "Good call. I've updated the draft and re-ran the safety checks — no issues found. Want me to deploy it to Base Sepolia first so you can test it for free?" }]);
    }, 1600);
  };

  const empty = messages.length === 0;

  return (
    <div className="flex h-[calc(100svh-3.5rem)]">
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 px-6 py-3 md:px-8">
          <p className="truncate text-sm font-medium text-foreground">{conversations.find((c) => c.id === active)?.title ?? "New conversation"}</p>
          <div className="flex shrink-0 items-center gap-2">
            <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm"><History /> History</Button>
              </SheetTrigger>
              <SheetContent side="right" className="glass w-80 border-l p-0">
                <SheetHeader className="p-6 pb-2"><SheetTitle>Conversations</SheetTitle></SheetHeader>
                <ul className="space-y-1 px-3">
                  {conversations.map((c) => (
                    <li key={c.id}>
                      <button
                        onClick={() => { setActive(c.id); setMessages(initial); setHistoryOpen(false); }}
                        className={cn("w-full rounded-xl px-4 py-3.5 text-left transition-colors hover:bg-accent", active === c.id && "bg-accent")}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="truncate text-sm font-medium text-foreground">{c.title}</span>
                          <span className="shrink-0 text-[11px] text-muted-foreground">{c.at}</span>
                        </div>
                        <span className="block truncate text-xs text-muted-foreground">{c.preview}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </SheetContent>
            </Sheet>
            <Button variant="outline" size="sm" onClick={() => { setMessages([]); setActive(""); }}><Plus /> New chat</Button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-11 px-6 py-11 md:px-8">
            {empty && (
              <div className="animate-fade-up pt-16 text-center">
                <LogoMark className="mx-auto size-12" />
                <h1 className="mt-6 font-display text-5xl leading-none text-foreground">What do you want to build on-chain?</h1>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Describe it in plain English. ChainPilot writes the contract from audited templates and explains every line.</p>
                <div className="mx-auto mt-8 grid max-w-xl gap-3 sm:grid-cols-2">
                  {suggestions.map((s) => (
                    <button key={s.text} onClick={() => send(s.text)}
                      className="flex items-center gap-4 rounded-2xl border glass p-5 text-left text-sm text-foreground shadow-soft transition-all hover:-translate-y-px hover:border-primary/30">
                      <s.icon className="size-4 shrink-0 text-primary" /> {s.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => m.role === "user" ? (
              <div key={m.id} className="animate-fade-up flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-6 py-4 text-sm leading-relaxed text-primary-foreground shadow-button">{m.text}</div>
              </div>
            ) : (
              <div key={m.id} className="animate-fade-up flex gap-4">
                <LogoMark className="size-7" />
                <div className="min-w-0 flex-1 space-y-6">
                  <p className="text-sm leading-relaxed text-foreground">{m.text}</p>
                  {m.contract && (
                    <>
                      <CodeBlock code={sampleContract} filename="LumenPass.sol" />
                      <div className="rounded-2xl border glass p-6 shadow-soft">
                        <div className="flex items-center gap-3 text-sm font-semibold text-foreground">
                          <ShieldCheck className="size-4 text-success" /> Safety checks passed
                        </div>
                        <dl className="mt-3 grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-4">
                          {[["Standard", "ERC-721"], ["Max supply", "5,000"], ["Mint price", "0.02 ETH"], ["Royalty", "5%"]].map(([k, v]) => (
                            <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium text-foreground">{v}</dd></div>
                          ))}
                        </dl>
                        <div className="mt-4 flex flex-wrap gap-3">
                          <Button size="sm" className="shadow-button" asChild><Link to="/deployments/new"><Rocket /> Deploy this contract</Link></Button>
                          <Button size="sm" variant="outline" onClick={() => send("Explain the mint function line by line")}>Explain it</Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex gap-4" aria-live="polite">
                <LogoMark className="size-7" />
                <div className="flex items-center gap-1.5 rounded-2xl bg-muted px-6 py-4">
                  {[0, 1, 2].map((i) => <span key={i} className="animate-blink size-1.5 rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 0.15}s` }} />)}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="border-t bg-background/80 p-6 backdrop-blur-md">
          <form onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border glass p-3 shadow-elevated focus-within:border-primary/40">
            <button type="button" aria-label="Attach file" className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-accent"><Paperclip className="size-4" /></button>
            <textarea
              aria-label="Message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
              rows={1}
              placeholder="Describe the contract you want to deploy…"
              className="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-3 text-sm outline-hidden placeholder:text-muted-foreground"
            />
            <Button type="submit" size="icon" aria-label="Send" disabled={!input.trim() || typing} className="shrink-0 rounded-lg shadow-button">
              <ArrowUp />
            </Button>
          </form>
          <p className="mx-auto mt-2 flex max-w-3xl items-center justify-center gap-2 text-[11px] text-muted-foreground">
            <Sparkles className="size-3" /> Always deploy to a testnet first. ChainPilot never holds your keys.
          </p>
        </div>
      </section>
    </div>
  );
}
