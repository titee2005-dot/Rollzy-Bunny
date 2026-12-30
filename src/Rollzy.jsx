// src/Rollzy.jsx - the last section of the home page: the fan club. On the left its logo and where to follow it, on the right the invitation
// into its OpenChat: somebody is typing, then the message opens. Below it the garden of the footer goes on (Footer.jsx)
import { useRef } from "react";
import { MessageCircleHeart } from "lucide-react";
import GardenHead from "./GardenHead.jsx";
import { code, codeSize, openChat } from "./openChat.js";
import RollzyLogo from "./RollzyLogo.jsx";
import { marks } from "./siteMarks.jsx";
import { useSeen } from "./useSeen.js";
import "./Rollzy.css";

const places = [
  ["facebook", "Facebook", "Rollzy Bunny", "https://www.facebook.com/ROLLZYBUNNY"],
  ["instagram", "Instagram", "@rollzybunny", "https://www.instagram.com/rollzybunny"],
  ["tiktok", "TikTok", "@rollzy.bunny", "https://www.tiktok.com/@rollzy.bunny"],
  ["x", "X", "@ROLLZYBUNNY", "https://x.com/rollzybunny"],
];

function Rollzy() {
  const inner = useRef(null);
  const [here, seen] = useSeen(inner, 0.3);
  return (
    <section id="rollzy" className={here ? "rb rb--here" : "rb"}>
      <GardenHead title="Rose’s Garden" />
      <div ref={inner} className={seen ? "rb-inner rb-inner--in" : "rb-inner"}>
        <div className="rb-club">
          <RollzyLogo />
          <ul>
            {places.map(([site, name, handle, href], index) => (
              <li key={site} style={{ "--n": index }}><a className={`rb-${site}`} href={href} target="_blank" rel="noopener noreferrer" title={handle}><i>{marks[site]}</i><small>{name}</small></a></li>
            ))}
          </ul>
        </div>
        <div className="rb-chat">
          <div className="rb-typing" aria-hidden="true"><i /><i /><i /></div>
          <div className="rb-says">
            <svg className="rb-tail" viewBox="0 0 60 46" aria-hidden="true"><path d="M8 0C11 17 8 32 0 44C22 42 44 28 54 0Z" /></svg>
            <svg className="rb-code" viewBox={`0 0 ${codeSize} ${codeSize}`} shapeRendering="crispEdges" role="img" aria-label="QR ของ LINE OpenChat"><path d={code} /></svg>
            <div>
              <small>LINE OpenChat</small>
              <p>มาคุยเรื่องโรส <span>ไปด้วยกันนะ</span></p>
              <a className="rb-join" href={openChat} target="_blank" rel="noopener noreferrer"><MessageCircleHeart aria-hidden="true" />เข้าร่วม OpenChat</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Rollzy;
