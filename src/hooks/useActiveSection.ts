import { useEffect, useState } from "react";

/** Returns the id of the page section currently crossing the upper third of the viewport. */
export function useActiveSection<T extends string>(ids: readonly T[]): T {
  const [active, setActive] = useState<T>(ids[0]);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const pageHeight = document.documentElement.scrollHeight;
      // A short last section may never reach the line, so the end of the page always selects it.
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= pageHeight - 2;
      if (atEnd) {
        setActive(ids[ids.length - 1]);
        return;
      }
      const line = window.innerHeight / 3;
      let current = ids[0];
      for (const id of ids) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ids]);

  return active;
}
