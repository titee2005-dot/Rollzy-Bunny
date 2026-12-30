// src/YouTubeLink.jsx - the quiet link to a clip on YouTube: the red sign and a word, no button behind it
import { ArrowUpRight } from "lucide-react";
import { onYouTube } from "./videos.js";

function YouTubeLink({ id }) {
  return (
    <a className="vd-link" href={onYouTube(id)} target="_blank" rel="noopener noreferrer">
      <svg className="vd-tube" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="6" fill="#f03" /><path d="M11 5.6v8.8L18.8 10Z" fill="#fff" /></svg>
      YouTube<ArrowUpRight aria-hidden="true" />
    </a>
  );
}

export default YouTubeLink;
