// src/usePageInfo.js - the name of a page in the browser tab and its description for Google.
// Those of the home page stand in index.html; they come back when the page is left
import { useLayoutEffect } from "react";

export function usePageInfo(title, description) {
  useLayoutEffect(() => {
    const note = document.querySelector('meta[name="description"]');
    const before = [document.title, note.content];
    [document.title, note.content] = [title, description];
    return () => { [document.title, note.content] = before; };
  }, [title, description]);
}
