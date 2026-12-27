<<<<<<< HEAD
# منصة إنتاج الفيديو الذكية — AI Video Production Platform

منصة مفتوحة المصدر لإنتاج الفيديوهات التعليمية بالذكاء الاصطناعي. تتيح رفع الفيديو، وصف الفكرة، اختيار الصوت، توليد المؤثرات الصوتية والتعليقات التوضيحية، وتصدير الفيديو النهائي بصيغة MP4 مع الحفاظ على هوية بصرية موحدة.

English: An open-source, modular AI-powered video production platform for educational videos. Upload a video, describe your idea, pick or generate a voiceover, auto-generate synchronized sound effects and captions, apply a brand preset, and export a polished MP4.

## الميزات الأساسية / Core Features

- **رفع فيديو** — رفع فيديو موجود ومعالجته.
- **وصف الفكرة** — إدخال وصف للمحتوى والهدف والنمط الإبداعي.
- **اختيار الصوت** — أصوات ذكية اصطناعية (Piper TTS) أو رفع صوت مخصص.
- **توليد المؤثرات الصوتية** — اختيار متزامن للمؤثرات بناءً على وصف الفيديو.
- **التعليقات التوضيحية** — تحويل الكلام إلى نص متزامن (faster-whisper) مع أنماط قابلة للتخصيص.
- **تصدير MP4** — تجميع الفيديو والصوت والتعليقات وإخراج فيديو نهائي.
- **الهوية البصرية (Brand Presets)** — ألوان، خطوط، أنماط التعليقات، preset حركة للحفاظ على التناسق.
- **واجهة نظيفة وحديثة** — React + Tailwind، تجربة خطوة بخطوة (Wizard).

## البنية التقنية / Architecture

```
video-platform/
├── backend/                 # FastAPI (Python)
│   ├── app/
│   │   ├── main.py          # نقطة الدخول وتجميع المسارات
│   │   ├── api/             # مسارات API (upload, captions, voice, sfx, brand, export)
│   │   ├── services/        # منطق الأعمال (نسخ الصوت، TTS، المؤثرات، خلط الصوت، تحرير الفيديو، العلامات)
│   │   ├── core/config.py   # الإعدادات والمسارات
│   │   └── models/schemas.py # نماذج Pydantic
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/                # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── App.jsx          # سير العمل خطوة بخطوة
│   │   ├── services/api.js  # عميل API
│   │   └── index.css
│   └── package.json
├── media/                   # uploads, outputs, sfx, assets (تُشاء تلقائياً)
├── docker-compose.yml
└── README.md
```

## الأدوات مفتوحة المصدر المستخدمة

| الغرض | الأداة |
|------|--------|
| API | FastAPI |
| نسخ الكلام إلى نص | faster-whisper |
| توليد الصوت (TTS) | Piper TTS |
| معالجة الصوت | pydub, librosa |
| تحرير الفيديو والتصدير | moviepy + ffmpeg |
| واجهة المستخدم | React, Vite, Tailwind CSS, lucide-react |

## متطلبات التشغيل / Prerequisites

- Python 3.10+
- Node.js 18+
- FFmpeg (مثبت على النظام)
- (اختياري) Docker و Docker Compose

## التشغيل السريع / Quick Start

### باستخدام Docker Compose (موصى به)

```bash
# نسخ مستودع المشروع
git clone https://github.com/AbdulnasserFarhood/video-platform.git
cd video-platform

# إعداد متغيرات البيئة لل backend
cp backend/.env.example backend/.env

# تشغيل الخدمات
docker-compose up --build

# الواجهة الأمامية: http://localhost:3000
# واجهة API: http://localhost:8000
# توثيق API: http://localhost:8000/docs
```

### التشغيل اليدوي

**الباك إند (FastAPI):**
```bash
cd backend
python -m venv .venv
# ويندوز: .venv\Scripts\activate
# لينكس/ماك: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

**الواجهة الأمامية (React):**
```bash
cd frontend
npm install
npm run dev   # يعمل على http://localhost:3000
```

## سير العمل / Workflow

1. **رفع الفيديو** — اختر ملف فيديو (MP4/MOV/MKV/AVI/WEBM).
2. **وصف الفكرة** — اكتب وصفاً للمحتوى والهدف (يُستخدم لاختيار المؤثرات وتوليد الصوت).
3. **اختيار الصوت** — اختر صوتاً ذكياً أو ارفع صوتاً مخصصاً، ثم قيم معدل الكلام والنبرة.
4. **المؤثرات الصوتية** — تُختار تلقائياً بناءً على الوصف وتُضاف للفيديو.
5. **التعليقات التوضيحية** — تُولّد آلياً متزامنة مع السرد اللغوي.
6. **الهوية البصرية** — اختر أو أنشئ preset للألوان والخطوط وأنماط التعليقات.
7. **معاينة وتصدير** — حمّل الفيديو النهائي بصيغة MP4.

## نقاط API رئيسية

- `GET /health` — فحص حالة الخدمة
- `POST /api/upload` — رفع فيديو
- `POST /api/captions` — توليد تعليقات توضيحية لملف مرفوع
- `GET /api/voices` — قائمة الأصوات المتاحة
- `POST /api/synthesize` — توليد صوت من نص (Piper TTS)
- `GET /api/sfx` — مكتبة المؤثرات الصوتية
- `POST /api/sfx/select` — اختيار مؤثرات بناءً على السياق
- `GET/POST/PUT/DELETE /api/brands` — إدارة الهويات البصرية
- `POST /api/export` — تصدير الفيديو النهائي MP4

## ملاحظات هامة

- نماذج faster-whisper و Piper TTS تُحمّل عند أول تشغيل وقد تستغرق وقتاً وتستهلك مساحة.
- للتجارة الحقيقية، يُستحسن إضافة مصادقة، قاعدة بيانات (PostgreSQL/SQLite)، وتخزين سحابي للملفات الكبيرة.
- التصدير بمعالجة فيديو كاملة يعتمد على FFmpeg و moviepy ويحتاج موارد CPU/ذاكرة كافية.

## الترخيص

مفتوح المصدر — للمساهمة والتطوير.
=======
منصة خاصة لإنتاج الفيديوهات التعليمية بالذكاء الاصطناعي.
تشمل رفع الفيديو، وصف الفكرة، اختيار الصوت، توليد المؤثرات والكابشن، وتصدير MP4.
>>>>>>> f8eb26587277967633e21b04dae6cf6cea8b562f
