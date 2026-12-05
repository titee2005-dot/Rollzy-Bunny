/**
 * Client-side 1080×1350 (4:5 share-ready) Collector's Edition 2026 Recap Poster PNG Exporter.
 *
 * Paints the selected Makoto Shinkai seasonal backdrop, luxury double-gold framing,
 * Rose BNK48's curated 6-photo 2026 memory mosaic, editorial milestone highlights
 * (strictly ZERO vote numbers), collected 13-station stamp strip, and vintage ticket footer.
 */

export const RECAP_THEMES = {
  spring: {
    id: "spring",
    label: { th: "ซากุระพาสเทล", en: "Sakura Dawn" },
    bg: "/rose-recap/bg-spring.jpg",
    veilTop: "rgba(32, 20, 44, 0.78)",
    veilMid: "rgba(38, 22, 48, 0.86)",
    veilBot: "rgba(22, 13, 30, 0.94)",
    accent: "#ffb8d2",
    accentSoft: "#ffe8f2",
    gold: "#f7d594",
    cardBg: "rgba(255, 240, 248, 0.08)",
    border: "rgba(255, 198, 220, 0.42)",
  },
  winter: {
    id: "winter",
    label: { th: "คืนดาวฤดูหนาว", en: "Starlit Night" },
    bg: "/rose-recap/bg-winter.jpg",
    veilTop: "rgba(16, 22, 52, 0.76)",
    veilMid: "rgba(20, 26, 62, 0.84)",
    veilBot: "rgba(12, 15, 38, 0.95)",
    accent: "#fae4a8",
    accentSoft: "#fff5d6",
    gold: "#fae4a8",
    cardBg: "rgba(232, 240, 255, 0.08)",
    border: "rgba(250, 228, 168, 0.42)",
  },
  bloom: {
    id: "bloom",
    label: { th: "กุหลาบบาน", en: "Rose Bloom" },
    bg: "/rose-recap/bg-bloom.jpg",
    veilTop: "rgba(42, 18, 38, 0.78)",
    veilMid: "rgba(48, 20, 42, 0.86)",
    veilBot: "rgba(26, 10, 24, 0.95)",
    accent: "#ff9ec0",
    accentSoft: "#ffe0ec",
    gold: "#f9cb7c",
    cardBg: "rgba(255, 226, 238, 0.08)",
    border: "rgba(255, 168, 202, 0.45)",
  },
};

export const RECAP_GALLERY = [
  { src: "/rose-about.jpg", code: "RS01", label: { th: "ม.ค.", en: "JAN" } },
  { src: "/rose-cover2.jpg", code: "RS03", label: { th: "มี.ค.", en: "MAR" } },
  { src: "/press1.JPG", code: "RS05", label: { th: "พ.ค.", en: "MAY" } },
  { src: "/rose-about2.jpg", code: "RS06", label: { th: "มิ.ย.", en: "JUN" } },
  { src: "/busking1.JPG", code: "RS08", label: { th: "ส.ค.", en: "AUG" } },
  { src: "/rose-cover1.JPG", code: "RS11", label: { th: "พ.ย.", en: "NOV" } },
];

export const RECAP_MILESTONES = [
  {
    key: "journey",
    value: { th: "12 เดือน", en: "12 Months" },
    caption: { th: "20+ ความทรงจำตลอดปี", en: "20+ Cherished Memories" },
  },
  {
    key: "center",
    value: { th: "First Center", en: "First Center" },
    caption: { th: "MV แค่เพียงมีเธอ", en: "Kimi ga Iru Dake de" },
  },
  {
    key: "kami7",
    value: { th: "Kami 7 · #2", en: "Kami 7 · #2" },
    caption: { th: "ประวัติศาสตร์ GE 2026", en: "Historic GE 2026 Finish" },
  },
  {
    key: "stage",
    value: { th: "Series & Stage", en: "Series & Stage" },
    caption: { th: "Shock Me Girls · คอนเสิร์ตใหญ่", en: "Shock Me Girls & Concerts" },
  },
];

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRectPath(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/** Draws an image using face-safe `object-fit: cover` (biased slightly upward at `focusY`). */
function drawCover(g, img, x, y, w, h, focusY = 0.22) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return;
  const imgAr = img.naturalWidth / img.naturalHeight;
  const boxAr = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgAr > boxAr) {
    sw = img.naturalHeight * boxAr;
    sx = (img.naturalWidth - sw) * 0.5;
  } else {
    sh = img.naturalWidth / boxAr;
    sy = (img.naturalHeight - sh) * focusY;
  }
  g.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export async function exportRecapPoster({ themeId = "spring", lang = "th", stamps = {}, stampStops = [] }) {
  const theme = RECAP_THEMES[themeId] ?? RECAP_THEMES.spring;
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const [bgImg, ...photos] = await Promise.all([
    loadImage(theme.bg),
    ...RECAP_GALLERY.map((item) => loadImage(item.src)),
  ]);

  const W = 1080;
  const H = 1350;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d");

  // 1. Seasonal Makoto Shinkai painted backdrop + dark editorial velvet glaze
  g.fillStyle = "#181024";
  g.fillRect(0, 0, W, H);
  if (bgImg) drawCover(g, bgImg, 0, 0, W, H, 0.5);

  const glaze = g.createLinearGradient(0, 0, 0, H);
  glaze.addColorStop(0, theme.veilTop);
  glaze.addColorStop(0.5, theme.veilMid);
  glaze.addColorStop(1, theme.veilBot);
  g.fillStyle = glaze;
  g.fillRect(0, 0, W, H);

  // Subtle ambient glow aura behind header
  const aura = g.createRadialGradient(W * 0.5, 190, 20, W * 0.5, 190, 480);
  aura.addColorStop(0, "rgba(255, 206, 226, 0.16)");
  aura.addColorStop(1, "rgba(255, 206, 226, 0)");
  g.fillStyle = aura;
  g.fillRect(0, 0, W, 620);

  // 2. Sculpted double-line collector's poster border
  g.strokeStyle = theme.border;
  g.lineWidth = 2;
  roundRectPath(g, 36, 36, W - 72, H - 72, 34);
  g.stroke();
  g.strokeStyle = "rgba(255, 248, 240, 0.14)";
  g.lineWidth = 1;
  roundRectPath(g, 48, 48, W - 96, H - 96, 26);
  g.stroke();

  // 3. Header: Commemorative Railway Title
  g.textAlign = "center";
  g.fillStyle = theme.accent;
  g.font = '700 20px "JetBrains Mono", monospace';
  g.fillText("ROSE EXPRESS  ·  2026 RECAP", W / 2, 114);

  g.fillStyle = "#fff8f2";
  g.font = '400 58px "Chonburi", "Yeseva One", serif';
  g.fillText(lang === "th" ? "สายอยากจะไปกับเธอ" : "The Come-With-Me Line", W / 2, 188);

  g.fillStyle = "rgba(248, 237, 227, 0.78)";
  g.font = '500 24px "Anuphan", sans-serif';
  g.fillText(
    lang === "th"
      ? "บันทึก 12 เดือนแห่งความทรงจำของ Rose BNK48"
      : "Twelve Months of Memories with Rose BNK48",
    W / 2,
    234,
  );

  // 4. Curated 3×2 Photo Mosaic Grid
  const gridX = 76;
  const gridY = 276;
  const gap = 22;
  const cols = 3;
  const cardW = (W - gridX * 2 - gap * (cols - 1)) / cols;
  const cardH = 264;

  RECAP_GALLERY.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = gridX + col * (cardW + gap);
    const y = gridY + row * (cardH + gap);

    g.save();
    roundRectPath(g, x, y, cardW, cardH, 20);
    g.fillStyle = "rgba(255, 250, 245, 0.12)";
    g.fill();
    g.clip();
    drawCover(g, photos[idx], x, y, cardW, cardH, 0.2);

    // Subtle bottom shadow for crisp month badge
    const bShade = g.createLinearGradient(x, y + cardH - 76, x, y + cardH);
    bShade.addColorStop(0, "rgba(18, 10, 24, 0)");
    bShade.addColorStop(1, "rgba(18, 10, 24, 0.72)");
    g.fillStyle = bShade;
    g.fillRect(x, y + cardH - 76, cardW, 76);

    // Month pill
    roundRectPath(g, x + 14, y + cardH - 42, 92, 28, 14);
    g.fillStyle = "rgba(24, 14, 32, 0.78)";
    g.fill();
    g.strokeStyle = theme.border;
    g.lineWidth = 1;
    g.stroke();

    g.fillStyle = theme.accentSoft;
    g.font = '700 14px "JetBrains Mono", "Anuphan", sans-serif';
    g.textAlign = "center";
    g.fillText(`${item.code} · ${item.label[lang]}`, x + 60, y + cardH - 23);
    g.restore();

    // Outer double-bezel highlight border
    roundRectPath(g, x, y, cardW, cardH, 20);
    g.strokeStyle = "rgba(255, 244, 248, 0.34)";
    g.lineWidth = 2;
    g.stroke();
  });

  // 5. 4 Clean 2026 Milestone Cards (2×2 Grid, ZERO vote numbers!)
  const msY = gridY + cardH * 2 + gap + 34;
  const msGap = 20;
  const msW = (W - gridX * 2 - msGap) / 2;
  const msH = 122;

  RECAP_MILESTONES.forEach((m, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = gridX + col * (msW + msGap);
    const y = msY + row * (msH + msGap);

    roundRectPath(g, x, y, msW, msH, 20);
    g.fillStyle = theme.cardBg;
    g.fill();
    g.strokeStyle = idx === 2 ? theme.accent : "rgba(255, 248, 242, 0.16)";
    g.lineWidth = idx === 2 ? 1.8 : 1.2;
    g.stroke();

    g.textAlign = "center";
    g.fillStyle = idx === 2 ? theme.gold : "#fff8f2";
    g.font = '400 34px "Chonburi", "Yeseva One", serif';
    g.fillText(m.value[lang], x + msW / 2, y + 58);

    g.fillStyle = "rgba(248, 237, 227, 0.78)";
    g.font = '500 20px "Anuphan", sans-serif';
    g.fillText(m.caption[lang], x + msW / 2, y + 96);
  });

  // 6. Ticket Perforation Line + 13-Station Commemorative Stamp Strip
  const perfY = msY + msH * 2 + msGap + 36;
  g.save();
  g.strokeStyle = "rgba(255, 240, 232, 0.24)";
  g.lineWidth = 1.5;
  g.setLineDash([8, 10]);
  g.beginPath();
  g.moveTo(76, perfY);
  g.lineTo(W - 76, perfY);
  g.stroke();
  g.restore();

  const totalStamps = stampStops.length || 13;
  const collected = stampStops.filter((s) => stamps[s.id]).length;
  const dotY = perfY + 46;
  const dotSpan = W - 200;
  for (let i = 0; i < totalStamps; i++) {
    const stop = stampStops[i];
    const isOn = stop ? Boolean(stamps[stop.id]) : false;
    const cx = 100 + (totalStamps > 1 ? (i / (totalStamps - 1)) * dotSpan : dotSpan / 2);
    g.beginPath();
    g.arc(cx, dotY, 15, 0, Math.PI * 2);
    if (isOn) {
      g.fillStyle = theme.accent;
      g.fill();
      g.fillStyle = "#1d1024";
      g.font = '700 13px "JetBrains Mono", sans-serif';
      g.textAlign = "center";
      g.fillText(String(i + 1).padStart(2, "0"), cx, dotY + 5);
    } else {
      g.strokeStyle = "rgba(255, 240, 232, 0.28)";
      g.lineWidth = 1.6;
      g.stroke();
      g.fillStyle = "rgba(255, 240, 232, 0.42)";
      g.font = '600 11px "JetBrains Mono", sans-serif';
      g.textAlign = "center";
      g.fillText(String(i + 1).padStart(2, "0"), cx, dotY + 4);
    }
  }

  g.textAlign = "center";
  g.fillStyle = theme.accentSoft;
  g.font = '600 18px "JetBrains Mono", "Anuphan", sans-serif';
  g.fillText(
    lang === "th"
      ? `ตราประทับสถานี ${collected}/${totalStamps}  ·  NO. RS-2026`
      : `STATION SEALS ${collected}/${totalStamps}  ·  NO. RS-2026`,
    W / 2,
    dotY + 46,
  );

  // 7. Commemorative Footer
  g.fillStyle = "rgba(248, 237, 227, 0.56)";
  g.font = '600 16px "JetBrains Mono", "Anuphan", sans-serif';
  g.fillText(
    lang === "th"
      ? "ROLLZYBUNNY · แล้วพบกันที่สถานีถัดไป 2027"
      : "ROLLZYBUNNY · SEE YOU AT THE NEXT STATION 2027",
    W / 2,
    H - 68,
  );

  // Trigger clean PNG download
  const blob = await new Promise((resolve) => cv.toBlob(resolve, "image/png"));
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rose-express-2026-recap-${theme.id}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
