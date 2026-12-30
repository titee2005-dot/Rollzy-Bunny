// src/AllGalleryPage.jsx - every picture of src/photos.js, whole, in columns (photoColumns.js). Thin frames, some of them a polaroid with its event
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "./Footer.jsx";
import Navbar from "./Navbar.jsx";
import GalleryModal from "./GalleryModal.jsx";
import GalleryPhoto from "./GalleryPhoto.jsx";
import { inOrder, layOut } from "./photoColumns.js";
import { small } from "./photoFiles.js";
import { kinds, photos } from "./photos.js";
import { usePageInfo } from "./usePageInfo.js";
import "./App.css";
import "./Gallery.css";

const tabs = [["All", photos], ...kinds.map((kind) => [kind, photos.filter((photo) => photo.kind === kind)])];
const FIRST = 12; // so many pictures are ready before another group comes in
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
const fit = () => (window.innerWidth > 1100 ? 4 : window.innerWidth > 760 ? 3 : 2);

function AllGalleryPage() {
  usePageInfo("ภาพโรส BNK48 ทั้งหมด | Rollzy Bunny", "รวมภาพโรส BNK48 จากงานอีเวนต์และบนเวที พร้อมชื่องานและเครดิตช่างภาพทุกรูป กดดูแบบเต็มจอได้");
  const [tab, setTab] = useState(0); // the group that is marked
  const [shown, setShown] = useState(0); // the group on the page: it follows once the old one has faded and the new one can be shown
  const bar = useRef(null);
  const [open, setOpen] = useState(null);
  const [count, setCount] = useState(fit);
  const parts = useMemo(() => layOut(tabs[shown][1], count), [shown, count]);
  // the viewer goes through them the way they stand on the page
  const list = useMemo(() => inOrder(parts), [parts]);
  const ready = useMemo(() => new Set(list.slice(0, FIRST)), [list]);
  const picture = ({ photo, frame }) => <GalleryPhoto key={photo.name} photo={photo} frame={frame} first={ready.has(photo)} onOpen={() => setOpen(photo)} />;

  useEffect(() => {
    window.scrollTo(0, 0);
    const change = () => setCount(fit());
    window.addEventListener("resize", change);
    return () => window.removeEventListener("resize", change);
  }, []);

  useEffect(() => {
    if (tab === shown) return undefined;
    let live = true;
    const next = inOrder(layOut(tabs[tab][1], count)).slice(0, FIRST).map((photo) => {
      const image = new Image();
      image.src = small(photo);
      return image.decode().catch(() => {});
    });
    Promise.all([wait(200), Promise.race([wait(900), Promise.all(next)])]).then(() => { if (live) setShown(tab); });
    return () => { live = false; };
  }, [tab, shown, count]);

  // the line slides under the marked group
  useLayoutEffect(() => {
    const box = bar.current;
    const lay = () => {
      const { offsetLeft, offsetWidth } = box.querySelector("[aria-pressed='true']");
      box.style.setProperty("--at", `${offsetLeft}px`);
      box.style.setProperty("--long", offsetWidth / 100);
    };
    lay();
    const watch = new ResizeObserver(lay);
    watch.observe(box);
    watch.observe(box.firstElementChild); // the font may come later
    return () => watch.disconnect();
  }, [tab]);

  return (
    <div className="app-root">
      <Navbar />
      <main className="ga ga-page">
        <div className="ga-inner">
          <Link className="ga-back" to="/#gallery"><ArrowLeft aria-hidden="true" />หน้าแรก</Link>
          <h1>Gallery</h1>
          <div ref={bar} className="ga-tabs" role="group" aria-label="หมวดของรูป">
            {tabs.map(([name, items], index) => <button key={name} type="button" aria-pressed={index === tab} onClick={() => setTab(index)}>{name}<small>{items.length}</small></button>)}
            <i aria-hidden="true" />
          </div>
          <div className={tab === shown ? "ga-parts" : "ga-parts ga-parts--out"} key={shown}>
            {parts.map(({ across, columns }) => (across ? picture(across) : (
              <div className="ga-columns" key={columns[0][0].photo.name}>{columns.map((column, index) => <div key={index}>{column.map(picture)}</div>)}</div>
            )))}
          </div>
        </div>
      </main>
      {open && <GalleryModal items={list} index={list.indexOf(open)} onMove={(at) => setOpen(list[at])} onClose={() => setOpen(null)} />}
      <Footer />
    </div>
  );
}

export default AllGalleryPage;
