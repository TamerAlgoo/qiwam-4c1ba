# قِوام | Qiwam

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/TamerAlgoo/qiwam)

تطبيق رياضي (PWA) بالعربي والإنجليزي: خطة وجدول تمارين شخصي، محدد نسبة الدهون بالمجسمات (بدون ملامح)، حاسبات السعرات والماكروز والـ1RM، كالستنكس (شجرة مهارات) وكروس فت (WOD ومؤقتات)، تغذية بأكلات سعودية، ومدرب شخصي يجاوب أسئلة الرياضة والتغذية.

## النشر على Netlify (بالعربي)
1. ارفع هذا المجلد على GitHub.
2. في Netlify: **Add new site → Import an existing project → GitHub** واختر المستودع. الإعدادات تنقرأ تلقائياً من `netlify.toml` (الأمر `npm run build` والمجلد `dist`).
3. (اختياري) لتقوية ردود المدرب: **Site configuration → Environment variables → Add** باسم `GEMINI_API_KEY` وقيمته مفتاحك المجاني من Google AI Studio. **لا تحط المفتاح داخل الكود.** بعدها **Deploys → Trigger deploy**.
4. شارك الرابط أو صفحة `/install` (فيها رمز QR):
   - آيفون: Safari → زر المشاركة → «إضافة إلى الشاشة الرئيسية».
   - أندرويد: زر «ثبّت التطبيق».
5. (اختياري) ملف APK للأندرويد: افتح pwabuilder.com، حط رابط موقعك، اختر Android → Download، وارفع الملف باسم `public/qiwam.apk` ثم أعد النشر. زر تحميل الـAPK يظهر تلقائياً في صفحة `/install`.

بدون المفتاح، التطبيق يشتغل كامل والمدرب يرد من المدرب المدمج (بدون إنترنت).

## Deploy on Netlify (English)
1. Push this folder to GitHub.
2. Netlify → **Add new site → Import an existing project → GitHub** → pick the repo (settings come from `netlify.toml`).
3. (Optional) richer coach replies: add the environment variable `GEMINI_API_KEY` (free key from Google AI Studio), then redeploy. Never put the key in the code.
4. Share the site or its `/install` page (QR code). iPhone: Safari → Share → Add to Home Screen. Android: tap "Install the app".
5. Optional APK: pwabuilder.com → your URL → Android → download, save as `public/qiwam.apk`, redeploy.

## Local
```
npm install
npm run dev
```
Data stays on the device (localStorage); export/import a backup from the Profile tab. Estimates only, not medical advice.
