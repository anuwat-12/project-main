import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '10s', target: 10 }, // เริ่มต้นด้วย 10 VU ใน 10 วินาที
    { duration: '30s', target: 50 }, // เพิ่มเป็น 50 VU ใน 30 วินาที
    { duration: '20s', target: 30 }, // เพิ่มเป็น 50 VU ใน 30 วินาที
    { duration: '10s', target: 0 },  // ลดลงเป็น 0 VU ใน 10 วินาที
  ],
  thresholds: {      // ตั้งเกณฑ์ผ่าน/ไม่ผ่าน (SLA)
    http_req_failed: ['rate<0.05'], // อัตรา Error ต้องน้อยกว่า 5%
    http_req_duration: ['p(95)<5000'], // 95% ของผู้ใช้ต้องโหลดหน้าเว็บเสร็จใน 5 วินาที
  },
};

export default function () {
  const url = 'https://legendary-chebakia-b110d1.netlify.app/';

  // เปลี่ยนจาก http.post เป็น http.get สำหรับหน้าเว็บทั่วไป
  const res = http.get(url);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'page loaded fast': (r) => r.timings.duration < 1000,
  });

  sleep(Math.random() * 2 + 1); // สุ่ม sleep ระหว่าง 1-3 วินาที เพื่อให้เสถียร
}