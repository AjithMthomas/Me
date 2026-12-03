"use client";

import { useSyncExternalStore } from "react";
import { sections, type SectionId } from "@/content/profile";

let active: SectionId = "top";
const listeners = new Set<() => void>();
let observer: IntersectionObserver | null = null;
let users = 0;

function start() {
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          const id = e.target.id as SectionId;
          if (id !== active) {
            active = id;
            listeners.forEach((l) => l());
          }
        }
      }
    },
    { rootMargin: "-48% 0px -50% 0px" },
  );
  for (const s of sections) {
    const el = document.getElementById(s.id);
    if (el) observer.observe(el);
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (users++ === 0) requestAnimationFrame(start);
  return () => {
    listeners.delete(cb);
    if (--users === 0) {
      observer?.disconnect();
      observer = null;
    }
  };
}

export function useActiveSection() {
  return useSyncExternalStore(subscribe, () => active, () => "top" as SectionId);
}
