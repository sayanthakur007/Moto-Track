import { useEffect, useState } from "react";

/**
 * Turns true once the element is about to scroll into view, and stays true. The ref is a callback,
 * so it also works for elements that only appear after the data has loaded.
 */
export function useNearViewport<T extends HTMLElement>(margin = "600px") {
  const [element, ref] = useState<T | null>(null);
  const [near, setNear] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    if (near || !element) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setNear(true);
    }, { rootMargin: margin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [near, element, margin]);

  return { ref, near };
}
