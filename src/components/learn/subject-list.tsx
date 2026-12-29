"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The row of subjects. On narrow screens it starts with the open subject in view. */
export function SubjectList({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const row = list.current;
    const open = row?.querySelector("[aria-current]");
    if (!row || !open) return;
    const a = row.getBoundingClientRect();
    const b = open.getBoundingClientRect();
    row.scrollLeft += b.left + b.width / 2 - (a.left + a.width / 2);
  }, []);

  return <ul ref={list}>{children}</ul>;
}
