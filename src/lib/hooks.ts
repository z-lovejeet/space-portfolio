'use client';

import { useEffect, useState } from 'react';

/** Tracks the currently active section id via IntersectionObserver. */
export function useActiveSection(ids: string[]): string {
  const [active, setActive] = useState(ids[0] ?? '');

  // Stable string dependency so Navbar doesn't recreate observers every render
  const idsString = ids.join(',');

  useEffect(() => {
    const idArray = idsString.split(',');
    const elements = idArray
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [idsString]);

  return active;
}
