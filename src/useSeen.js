// src/useSeen.js - tells when a section is on the screen now, and whether it has ever been there (its entrance plays once)
import { useEffect, useState } from "react";
import { beenHome } from "./visit.js";

export function useSeen(section, threshold = 0.15) {
  const [here, setHere] = useState(false);
  const [seen, setSeen] = useState(beenHome);
  useEffect(() => {
    const watch = new IntersectionObserver((entries) => {
      const { isIntersecting } = entries.at(-1);
      setHere(isIntersecting);
      if (isIntersecting) setSeen(true);
    }, { threshold });
    watch.observe(section.current);
    return () => watch.disconnect();
  }, [section, threshold]);
  return [here, seen];
}
