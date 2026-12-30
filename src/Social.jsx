// src/Social.jsx - where to follow Rose. Instagram and TikTok stand side by side with their own feeds, under them her totals on iAM48 and her Facebook page
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Crown, Gift, Heart, ThumbsUp } from "lucide-react";
import GardenHead from "./GardenHead.jsx";
import Bunny from "./Bunny.jsx";
import { marks } from "./siteMarks.jsx";
import { useSeen } from "./useSeen.js";
import "./Social.css";

// ยอดล่าสุดที่จดไว้ ใช้แสดงระหว่างโหลดหรือเมื่อ iAM48 ไม่ตอบ (ยอดจริงดึงผ่าน /iam48/rose ตั้งไว้ใน vercel.json และ vite.config.js)
const noted = { followers: 7143, oshis: 1072, gifts: 6105064, likes: 26040, day: "2026-12-30" };
const sums = [["oshis", "Kami-Oshi", <Crown key="i" aria-hidden="true" />], ["followers", "Oshi", <Heart key="i" aria-hidden="true" />], ["gifts", "Gift", <Gift key="i" aria-hidden="true" />], ["likes", "Likes", <ThumbsUp key="i" aria-hidden="true" />]];
const full = new Intl.NumberFormat("en");
const short = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const thaiDay = new Intl.DateTimeFormat("th-TH-u-ca-gregory", { day: "numeric", month: "short", year: "numeric" });

/** one site with its newest posts: TikTok's own profile embed. Instagram refuses that embed for this account, so there it is the Fouita widget */
function FeedCard({ site, name, handle, href, feed }) {
  return (
    <article className={`so-card so-card--${site}`}>
      <a className="so-top" href={href} target="_blank" rel="noopener noreferrer">
        <span className="so-site">{name}<ArrowUpRight aria-hidden="true" /></span>
        <strong>{handle}</strong>
        <span className="so-mark">{marks[site]}</span>
      </a>
      <div className="so-feed"><iframe src={feed} title={`${name} ${handle}`} loading="lazy" allow="encrypted-media; fullscreen" /></div>
    </article>
  );
}

/** a total whose digits roll up to their place, the last one longest. From a million on it is shortened (6.1M), the whole number is read out and shown on hover */
function Rolling({ value }) {
  const shown = (value < 1e6 ? full : short).format(value);
  return (
    <b title={value < 1e6 ? undefined : full.format(value)}>
      <span className="so-read">{full.format(value)}</span>
      <span className="so-roll" aria-hidden="true">
        {[...shown].map((digit, index) => (/\D/.test(digit)
          ? <span key={index}>{digit}</span>
          : <span key={index} className="so-digit">{digit}<i style={{ "--to": digit, "--n": index }}>{[..."0123456789"].map((one) => <span key={one}>{one}</span>)}</i></span>))}
      </span>
    </b>
  );
}

function Social() {
  const section = useRef(null);
  const board = useRef(null);
  const [near] = useSeen(section, 0);
  const [, seen] = useSeen(board, 0.25);
  const [stats, setStats] = useState(noted);

  useEffect(() => {
    if (!near) return undefined;
    const stop = new AbortController();
    fetch("/iam48/rose", { signal: stop.signal })
      .then((answer) => answer.json())
      .then((now) => { if (sums.every(([key]) => now[key] > 0)) setStats({ ...now, day: new Date() }); })
      .catch(() => {}); // the noted totals stay
    return () => stop.abort();
  }, [near]);

  return (
    <section id="social" ref={section} className="page-section so">
      <div className="page-section-inner">
        <GardenHead title="Social Media" note="ช่องทางติดตามโรส" />
        <div ref={board} className={seen ? "so-board so-board--in" : "so-board"}>
          <div className="so-feeds">
            <FeedCard site="instagram" name="Instagram" handle="@rose.bnk48office" href="https://www.instagram.com/rose.bnk48office/" feed="https://emb.fouita.com/widget/0x4b0c82/ftv7xly1q" />
            <FeedCard site="tiktok" name="TikTok" handle="@rose.bnk48official" href="https://www.tiktok.com/@rose.bnk48official" feed="https://www.tiktok.com/embed/@rose.bnk48official" />
          </div>
          <div className="so-more">
            <a className="so-iam" href="https://app.bnk48.com/member-profile/157" target="_blank" rel="noopener noreferrer">
              <span className="so-me">
                <span className="so-bunny"><Bunny pose="ears" /><img src="/social/rose-iam.jpg" alt="" width="200" height="200" loading="lazy" /></span>
                <span><span className="so-site">iAM48<ArrowUpRight aria-hidden="true" /></span><strong>Rose BNK48</strong></span>
              </span>
              <span className="so-sums">
                {sums.map(([key, label, sign]) => <span key={key}>{sign}<span><small>{label}</small><Rolling value={stats[key]} /></span></span>)}
              </span>
            </a>
            <a className="so-face" href="https://www.facebook.com/rose.bnk48official" target="_blank" rel="noopener noreferrer" aria-label="Facebook Rose BNK48 Official">
              <span className="so-f">{marks.facebook}</span>
              <span className="so-page"><strong>Facebook</strong><span>Rose BNK48 Official<ArrowUpRight aria-hidden="true" /></span></span>
            </a>
            <p className="so-day">ยอด iAM48 อัปเดต {thaiDay.format(new Date(stats.day))}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Social;
