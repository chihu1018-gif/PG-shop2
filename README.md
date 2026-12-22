# PG Shop

## Project Structure

```
pg-shop/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── error.js
│   │   │   └── upload.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── admin.js
│   │   │   ├── member.js
│   │   │   ├── store.js
│   │   │   └── orders.js
│   │   ├── utils/
│   │   │   ├── money.js
│   │   │   ├── orderId.js
│   │   │   └── audit.js
│   │   └── app.js
│   ├── migrations/
│   │   └── schema.sql
│   ├── uploads/
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── admin.html
│   ├── member.html
│   ├── store.html
│   ├── css/style.css
│   └── js/api.js
└── README.md
```

> หมายเหตุ: ไฟล์ที่จัดเก็บใน ZIP นี้เป็นไฟล์ที่ส่งมาในรอบนี้ ส่วนไฟล์อื่น ๆ ตามโครงสร้างด้านบน (เช่น backend/src/*, frontend/css/style.css, frontend/js/api.js ฯลฯ) ยังไม่ได้แนบมา สามารถนำมาวางเพิ่มในโฟลเดอร์ที่เตรียมไว้ได้เลย
