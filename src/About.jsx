// src/About.jsx - "All about Rose": one large photo, her own words in a bubble, the facts in plain rows
import { useEffect, useRef, useState } from "react";
import { Cake, Heart, MapPin, Ruler, Sparkles } from "lucide-react";
import RoseO from "./RoseO.jsx";
import { beenHome } from "./visit.js";
import "./About.css";

const PHOTOS = [
  { src: "/about/1.jpg", alt: "โรสในชุดสีขาว ยิ้มให้กล้อง", at: "50% 20%", size: [1000, 1499] },
  { src: "/about/2.jpg", alt: "โรสในชุดยูนิฟอร์มของวง", at: "50% 0", size: [960, 1280] },
  { src: "/about/3.jpg", alt: "โรสในเสื้อไหมพรมสีเข้ม", at: "50% 30%", size: [1000, 1500] },
];

// Rose's own sentence, cut into short parts that read in order after the first
const SAYS = [
  ["ยังมี Passion ยังไม่หมดไฟ", "และยังตั้งใจทำตามความฝันต่อไป"],
  ["หนูมีความฝันอยากเป็นศิลปิน", "อยากเป็นนักร้องมาตั้งแต่เด็กๆ"],
  ["หลังจากได้รู้จัก BNK48 ช่วงคุกกี้เสี่ยงทาย", "ก็ทำให้มีความรู้สึกอยากเป็นไอดอลมาตั้งแต่ตอนนั้น"],
  ["ในอีก 10 ปีข้างหน้า", "หนูอยากเห็นตัวเองที่ยังเป็นไอดอลอยู่"],
];

const FACTS = [
  [<Cake aria-hidden="true" />, "วันเกิด", "1 พฤศจิกายน 2550"],
  [<MapPin aria-hidden="true" />, "จังหวัด", "นครปฐม"],
  [<Ruler aria-hidden="true" />, "ส่วนสูง", "167 ซม. · กรุ๊ปเลือด B"],
  [<Heart aria-hidden="true" />, "ของโปรด", "แมว สุนัข กระต่าย อาหารญี่ปุ่น ปิ้งย่าง ส้มตำ"],
  [<Sparkles aria-hidden="true" />, "งานอดิเรก", "ดูซีรีส์ เล่นเกม ช็อปปิ้ง แต่งนิยาย"],
];

function About() {
  const section = useRef(null);
  const press = useRef(null);
  const [seen, setSeen] = useState(beenHome); // it has been on the screen: the entrance plays once
  const [here, setHere] = useState(false); // it is on the screen now
  const [reading, setReading] = useState(false);
  const [photo, setPhoto] = useState({ now: 0, was: 0, way: 1 });
  const [say, setSay] = useState(0);

  useEffect(() => {
    const watch = new IntersectionObserver((entries) => {
      const entry = entries.at(-1); // on a busy phone several changes arrive at once; the last one counts
      setHere(entry.isIntersecting);
      if (entry.isIntersecting) setSeen(true);
    }, { threshold: 0.15 });
    watch.observe(section.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!here || reading || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setTimeout(() => setSay((say + 1) % SAYS.length), 5500);
    return () => clearTimeout(timer);
  }, [here, reading, say]);

  const turn = (way) => setPhoto(({ now }) => ({ now: (now + way + PHOTOS.length) % PHOTOS.length, was: now, way }));
  const show = (index) => setPhoto(({ now }) => (index === now ? { now, was: now, way: 1 } : { now: index, was: now, way: index > now ? 1 : -1 }));

  return (
    <section id="about" ref={section} className={`me ${seen ? "me--in" : ""}`}>
      <h2 className="me-head" aria-label="All about Rose">
        <span className="me-about">All about</span>
        <span className="me-rose" aria-hidden="true"><b>R</b><RoseO /><b>s</b><b>e</b></span>
      </h2>

      <div className="me-body">
        <div className="me-photo">
          <button
            type="button"
            className="me-frame"
            aria-label="ดูภาพถัดไป"
            onPointerDown={(event) => { press.current = event.clientX; }}
            onPointerUp={(event) => {
              const moved = event.clientX - press.current;
              press.current = Math.abs(moved) > 30 ? "swiped" : null;
              if (press.current) turn(moved > 0 ? -1 : 1);
            }}
            onClick={() => { if (press.current !== "swiped") turn(1); press.current = null; }}
          >
            {PHOTOS.map(({ src, alt, at, size }, index) => (index === 0 || seen) && (
              <img
                key={src}
                src={src}
                alt={index === photo.now ? alt : ""}
                width={size[0]}
                height={size[1]}
                draggable="false"
                decoding="async"
                style={{ objectPosition: at, "--from": photo.way > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }}
                className={index === photo.now ? (photo.now === photo.was ? "on" : "on fresh") : index === photo.was ? "under" : ""}
              />
            ))}
          </button>
          <div className="me-dots">
            {PHOTOS.map(({ src }, index) => <button key={src} type="button" aria-label={`ภาพที่ ${index + 1}`} aria-current={index === photo.now} onClick={() => show(index)} />)}
          </div>
        </div>

        <div className="me-words">
          <span className="me-chip">BNK48 6th Generation</span>
          <h3>Panisara Buranapha</h3>

          <div className="me-say" onPointerEnter={() => setReading(true)} onPointerLeave={() => setReading(false)}>
            {SAYS.map(([one, two], index) => (
              <p key={one} className={index === say ? "on" : ""} aria-hidden={index !== say}>{one}<br />{two}</p>
            ))}
            <div className="me-dots">
              {SAYS.map(([one], index) => <button key={one} type="button" aria-label={`คำพูดที่ ${index + 1}`} aria-current={index === say} onClick={() => setSay(index)} />)}
            </div>
          </div>

          <dl>
            {FACTS.map(([icon, name, value], index) => (
              <div key={name} style={{ "--n": index }}>{icon}<dt>{name}</dt><dd>{value.split(" ").map((word, at) => <span key={at}>{word} </span>)}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export default About;
