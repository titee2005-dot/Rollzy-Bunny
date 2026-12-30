// src/AllSchedulePage.jsx
import { useEffect } from "react";
import Footer from "./Footer.jsx";
import Navbar from "./Navbar.jsx";
import Eventslist from "./Eventslist.jsx";
import { usePageInfo } from "./usePageInfo.js";

function AllSchedulePage() {
  usePageInfo("ตารางงานโรส BNK48 | Rollzy Bunny", "ตารางงานของโรส BNK48 ทั้งงานที่กำลังจะมาถึงและงานที่ผ่านมา พร้อมวันที่ สถานที่ และลิงก์ประกาศของแต่ละงาน");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="app-root app-root--cover">
      <Navbar />
      <main>
        <Eventslist />
      </main>
      <Footer />
    </div>
  );
}

export default AllSchedulePage;
