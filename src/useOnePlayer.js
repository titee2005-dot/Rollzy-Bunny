// src/useOnePlayer.js - only one section plays at a time: when a clip starts somewhere, the other section stops, so two sounds never mix
import { useEffect, useState } from "react";

export function useOnePlayer(name) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const hear = (event) => setPlaying(event.detail === name);
    window.addEventListener("rose-play", hear);
    return () => window.removeEventListener("rose-play", hear);
  }, [name]);
  const say = (who) => window.dispatchEvent(new CustomEvent("rose-play", { detail: who }));
  return [playing, () => say(name), () => { if (playing) say(""); }];
}
