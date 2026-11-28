import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/**
 * Swiss-style GSAP scroll motion for a page, scoped to `rootRef`:
 *
 * - `[data-split]`        headline lines slide up out of a mask (hero on load, others on scroll)
 * - `[data-reveal]`       fade/slide up when scrolled into view; children of
 *                         `[data-reveal-group]` are staggered together
 * - `[data-count]`        numbers count up from 0 when scrolled into view
 * - `[data-parallax]`     drifts horizontally while the page scrolls (scrubbed)
 *
 * Everything is reverted on unmount, and skipped under prefers-reduced-motion.
 */
export function useScrollAnimations(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger, SplitText);
    const splits: SplitText[] = [];

    const ctx = gsap.context(() => {
      // Headlines: line-by-line mask reveal.
      root.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
        const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
        splits.push(split);
        const onLoad = el.dataset["split"] === "load";
        gsap.from(split.lines, {
          yPercent: 110,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.09,
          delay: onLoad ? 0.15 : 0,
          ...(onLoad ? {} : { scrollTrigger: { trigger: el, start: "top 85%", once: true } }),
        });
      });

      // Single elements.
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 40,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // Groups: stagger direct children.
      root.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
        gsap.from(group.children, {
          y: 50,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: group, start: "top 85%", once: true },
        });
      });

      // Count-up numbers. data-count holds the target text, e.g. "38,400" or "$210M".
      root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const target = el.dataset["count"] ?? el.textContent ?? "";
        const match = target.match(/[\d,.]+/);
        if (!match) return;
        const end = parseFloat(match[0].replace(/,/g, ""));
        const decimals = (match[0].split(".")[1] ?? "").length;
        const [before, after] = [target.slice(0, match.index), target.slice((match.index ?? 0) + match[0].length)];
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            const n = obj.v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
            el.textContent = `${before}${n}${after}`;
          },
          onComplete: () => { el.textContent = target; },
        });
      });

      // Scrubbed horizontal drift (big footer wordmark).
      root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const amount = Number(el.dataset["parallax"] || 15);
        gsap.fromTo(
          el,
          { xPercent: -amount },
          { xPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } },
        );
      });
    }, root);

    // Trigger points are measured once, but the page keeps changing height after that
    // (web fonts swap in, the hero terminal types out lines). Re-measure whenever the
    // page's size changes so reveals fire at the right scroll position.
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    const ro = new ResizeObserver(() => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    ro.observe(root);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      ro.disconnect();
      clearTimeout(refreshTimer);
      ctx.revert();
      splits.forEach((s) => s.revert());
    };
  }, [rootRef]);
}
