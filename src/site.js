// src/site.js - สวิตช์ของเว็บจริง อยู่ในโค้ดเท่านั้น คนเข้าเว็บมองไม่เห็นและกดเองไม่ได้
// true  = ปิดปรับปรุง: เห็นแค่หน้าปกกับปุ่มไป Recap ส่วนอื่นขึ้นว่า "กำลังปิดปรับปรุง"
// false = เปิดเว็บเต็มเหมือนเดิม
// แก้แล้วต้องขึ้นเว็บใหม่ถึงจะมีผล
const CLOSED = false;

// ในเครื่อง (localhost) เห็นเว็บเต็มเสมอ ถ้าอยากดูหน้าปิดปรับปรุงให้เติม ?closed ท้ายลิงก์
export const isClosed = import.meta.env.DEV ? new URLSearchParams(window.location.search).has("closed") : CLOSED;
