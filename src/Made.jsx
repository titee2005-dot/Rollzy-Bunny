// src/Made.jsx - who made this site: the first line of every footer
import { Heart } from "lucide-react";

const heart = { display: "inline-block", width: "1.05em", height: "1.05em", marginRight: ".45em", verticalAlign: "-.14em", fill: "currentColor", color: "var(--heart, #ee6f9b)" };

const Made = () => <><Heart aria-hidden="true" style={heart} />RollzyBunny · Unofficial Fansite</>;

export default Made;
