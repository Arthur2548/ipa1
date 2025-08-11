# IPA Reader (Web + API on Vercel)

เว็บสำหรับป้อน **IPA** แล้วแปลงเป็นเสียงด้วย **AWS Polly** พร้อม **API** ให้เว็บอื่นเรียกใช้งานได้

## โครงสร้าง
```
ipa-reader-api-vercel/
├─ api/
│  ├─ read-ipa.js     # POST /api/read-ipa → รับ { ipa, voice } ตอบกลับเสียง MP3
│  └─ voices.js       # GET  /api/voices    → รายชื่อ Polly voices
├─ public/
│  └─ index.html      # เว็บ UI (เรียก API ข้างต้น)
├─ package.json
├─ vercel.json
├─ .env.example
└─ .gitignore
```

## การใช้งาน

### 1) ตั้งค่า AWS
1. เปิด AWS Console → สร้าง Access Key/Secret สำหรับ Polly
2. เปิดบริการ Polly ใน Region ที่จะใช้ (เช่น `us-east-1`)

คัดลอก `.env.example` เป็น `.env` แล้วเติมค่า:
```
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=YOUR_AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY=YOUR_AWS_SECRET_ACCESS_KEY
```

> ใน Vercel ให้ตั้งค่าเหล่านี้ใน **Project → Settings → Environment Variables**

### 2) เชื่อม GitHub + Deploy ด้วย Vercel
1. สร้าง GitHub repo ใหม่ แล้ว push โค้ดนี้ขึ้นไป
2. ไปที่ [Vercel](https://vercel.com) → Import Project จาก GitHub
3. ตั้ง Environment Variables: `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
4. Deploy → ได้โดเมน `https://<project>.vercel.app`
   - UI: `/<root>` (index.html ใน `public/` จะเป็นหน้าแรก)
   - API: `/api/voices`, `/api/read-ipa`

### 3) ทดสอบ API
```bash
# รายชื่อเสียง
curl https://<project>.vercel.app/api/voices

# สร้างเสียงจาก IPA (บันทึกเป็น out.mp3)
curl -X POST https://<project>.vercel.app/api/read-ipa \
  -H "Content-Type: application/json" \
  -d '{"ipa":"/ˈpɪdʒən/","voice":"Salli"}' \
  --output out.mp3
```

## Security
- เก็บคีย์ไว้ฝั่งเซิร์ฟเวอร์/Environment Variables เท่านั้น
- หากต้องการจำกัดการใช้งาน ให้เพิ่ม API key ตรวจที่หัวข้อ `Authorization` หรือ `x-api-key`
- ตั้ง `CORS` ถ้าจะเปิดให้โดเมนเฉพาะเรียก API ได้

## หมายเหตุ
- บางสัญลักษณ์ IPA ที่ Polly ไม่รองรับอาจสังเคราะห์ไม่ได้ ให้ปรับรูปสัทอักษรหรือทดลองเสียงอื่น
