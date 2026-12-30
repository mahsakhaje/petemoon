# محیط‌ها: توسعه، تست، ریلیز

| | توسعه | تست (staging) | ریلیز (production) |
|---|---|---|---|
| کجا | کامپیوتر خودتان | سرور، زیردامنه‌ی `test-` | سرور، دامنه‌ی اصلی |
| شاخه‌ی گیت | هر شاخه‌ی کاری | `develop` | `main` |
| `APP_ENV` بک‌اند | `development` | `staging` | `production` |
| دیتابیس | محلی | جدا | جدا، با پشتیبان‌گیری |
| پیامک | در لاگ | در لاگ | کاوه‌نگار |
| داده‌ی نمایشی | مجاز | مجاز | **ممنوع** |
| گوگل | — | مخفی | ایندکس می‌شود |

بک‌اند در ریلیز با پیامک آزمایشی، محدودیت خاموش (`RATE_LIMIT=off`) یا رمز ضعیف **اصلاً بالا نمی‌آید** و داده‌ی نمایشی هم اجرا نمی‌شود. اگر `APP_ENV` را روی سرور ندهید، ریلیز حساب می‌شود.

## روند کار
1. تغییر را روی `develop` بزنید.
2. سرور تست را از `develop` به‌روز و آزمایش کنید.
3. وقتی تأیید شد، `develop` را در `main` ادغام کنید (ترجیحاً با pull request).
4. سرور ریلیز را از `main` به‌روز کنید.

## بررسی خودکار
GitHub Actions (`.github/workflows/ci.yml`) روی هر پوش به `develop` و هر pull request سه بررسی اجرا می‌کند: `backend` (بیلد، ساخت جدول‌ها، داده‌ی نمایشی و پاسخ API)، `app` و `dashboard` (بیلد). این‌ها رفتار صفحه‌ها و دکمه‌ها را آزمایش **نمی‌کنند**؛ آن را روی سرور تست امتحان کنید.

## سرور تست
از `develop` در یک پوشه‌ی **جدا** clone کنید (مثلاً `~/petemoon-test`). همه‌ی دستورهای تست را در همین پوشه اجرا کنید.
```bash
git clone -b develop https://github.com/mahsakhaje/petemoon petemoon-test
cd petemoon-test/pet-services-backend
cp .env.staging.example .env.staging   # مقدارها را پر کنید
docker compose -p petemoon-staging --env-file .env.staging up -d --build
docker compose -p petemoon-staging --env-file .env.staging exec api node prisma/seed.js
```
`-p petemoon-staging` کانتینرها و دیتابیس را از ریلیز جدا می‌کند. آن را در هیچ دستور تستی جا نیندازید.

وب‌اپ و پنل (پورت‌ها هم جدا هستند):
```bash
cd ../pet-services-app && npm ci
NEXT_PUBLIC_APP_ENV=staging NEXT_PUBLIC_API_URL=https://test-api.example.ir/api NEXT_PUBLIC_SITE_URL=https://test-app.example.ir npm run build
API_URL_INTERNAL=http://127.0.0.1:4001/api npm start -- -p 4000

cd ../pet-services-dashboard && npm ci
NEXT_PUBLIC_APP_ENV=staging NEXT_PUBLIC_API_URL=https://test-api.example.ir/api npm run build
cp -r .next/static .next/standalone/.next/ && PORT=4002 node .next/standalone/server.js
```
در nginx زیردامنه‌های `test-api`، `test-app` و `test-panel` را به ۴۰۰۱، ۴۰۰۰ و ۴۰۰۲ بفرستید. بهتر است جلوی آن‌ها رمز (basic auth روی `test-app` و `test-panel`) بگذارید.

## اپ اندروید
نسخه‌ی تست فقط نشانی دیگری دارد:
```bash
flutter build apk --release --dart-define=APP_URL=https://test-app.example.ir
```
شناسه‌ی هر دو نسخه یکی است، پس روی یک گوشی جای هم نصب می‌شوند. APK تست را در بازار و مایکت منتشر نکنید.
