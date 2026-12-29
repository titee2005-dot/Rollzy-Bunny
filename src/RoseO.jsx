// src/RoseO.jsx - the rose that stands for the "o" in Rose, the same drawing as on the cover
import { useId } from "react";

function RoseO({ className }) {
  const id = useId();
  return (
    <svg className={className} viewBox="306 28 254 244" aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="290" y="10" width="290" height="280">
        <rect x="290" y="10" width="290" height="280" fill="#fff" />
        <g fill="none" stroke="#000" strokeWidth="12.5" strokeLinecap="round">
          <path pathLength="1" d="M438 149C452 151 462 140 460 126C457 109 443 100 428 101C409 103 397 119 398 136C400 157 418 169 437 169C463 168 482 148 481 123C479 94 456 76 427 76C391 77 367 103 366 135C364 192 402 248 470 268" />
          <path pathLength="1" d="M372 183C392 198 418 206 442 205C482 204 516 172 523 122C528 90 515 60 488 34" />
        </g>
      </mask>
      <ellipse mask={`url(#${id})`} cx="433" cy="150" rx="124" ry="119" fill="#f2788f" />
    </svg>
  );
}

export default RoseO;
