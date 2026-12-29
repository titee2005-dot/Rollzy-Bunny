// src/GalleryPhoto.jsx
import { useState } from "react";

/* รูปขนาดเบาของ /ชื่อ.JPG อยู่ที่ /photos/ชื่อ-s.jpg (ในหน้า) และ /photos/ชื่อ.jpg (ดูเต็มจอ)
   รูปใหม่ที่ยังไม่มีขนาดเบา จะใช้ไฟล์ต้นฉบับให้เอง */
function GalleryPhoto({ src, full = false, alt = "", ...rest }) {
  const [missing, setMissing] = useState(null);
  const light = src.replace(/^\/(.+)\.\w+$/, `/photos/$1${full ? "" : "-s"}.jpg`);
  return <img {...rest} alt={alt} src={missing === src ? src : light} onError={() => setMissing(src)} />;
}

export default GalleryPhoto;
