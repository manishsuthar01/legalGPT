"use client";

import { useEffect, useRef, useState } from "react";

// The panel stays pinned for the height of its trailing spacer. If the content
// is taller than the screen, pin its bottom so the illustration stays in view.
function getScrollRange(section: HTMLElement, panel: HTMLElement) {
  const panelHeight = panel.getBoundingClientRect().height;
  const inset = Math.min(0, window.innerHeight - panelHeight);
  return {
    inset,
    start: window.scrollY + section.getBoundingClientRect().top - inset,
    distance: section.clientHeight - panelHeight,
  };
}

export function useScrollSteps(count: number, thresholdBuffer = 0) {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const panel = panelRef.current;
    if (!section || !panel) return;

    let range = getScrollRange(section, panel);
    let frame = 0;
    function sync() {
      frame = 0;
      if (range.distance <= 0) return;
      const progress = Math.max(0, Math.min(1, (window.scrollY - range.start) / range.distance));
      const index = Math.min(count - 1, Math.floor(progress * count));
      const distance = range.distance;
      setSelected(current => {
        if (current === index) return current;
        const boundary = (index > current ? current + 1 : current) / count;
        return Math.abs(progress - boundary) * distance >= thresholdBuffer ? index : current;
      });
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    const measure = () => {
      range = getScrollRange(section, panel);
      panel.style.setProperty("--pin-top", `${range.inset}px`);
      onScroll();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(panel);
    observer.observe(document.body);
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [count, thresholdBuffer]);

  function selectStep(index: number) {
    const section = sectionRef.current;
    const panel = panelRef.current;
    if (!section || !panel) return;
    setSelected(index);
    const { start, distance } = getScrollRange(section, panel);
    if (distance > 0) {
      window.scrollTo({ top: start + distance * (index + 0.5) / count, behavior: "instant" });
    }
  }

  return { sectionRef, panelRef, selected, selectStep };
}
