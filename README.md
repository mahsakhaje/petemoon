# petemoon

- `pet-services-app`: customer app (Next.js)
- `pet-services-backend`: API (Express, Prisma, PostgreSQL)
- `pet-services-dashboard`: admin and provider panel (Next.js)
- `pet-services-mobile`: Android WebView shell (Flutter)
- [راهنمای استقرار](docs/deploy.md)
- [محیط‌های توسعه، تست و ریلیز](docs/environments.md)

## اجرای محلی

در `pet-services-backend` فایل `.env` بسازید:

```
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/pet_services
JWT_SECRET=یک-رشته‌ی-تصادفی-و-طولانی
PORT=3001
# برای ورودهای پشت سر هم هنگام آزمایش
OTP_RESEND_SECONDS=0
OTP_HOURLY_LIMIT=100
```

سپس:

```bash
cd pet-services-backend
npm install
npx prisma db push
npx prisma generate
npm run seed     # فقط داده‌ی نمایشی؛ روی دیتابیس واقعی اجرا نکنید
npm run dev
```

در دو ترمینال دیگر:

```bash
cd pet-services-app && npm install && npm run dev -- -p 3000
cd pet-services-dashboard && npm install && npm run dev -- -p 3002
```

- کد ورود در حالت آزمایشی داخل لاگ بک‌اند چاپ می‌شود.
- برای ادمین‌شدن: در پوشه‌ی بک‌اند `npm run make-admin -- 09121234567` و بعد در پنل «ورود ادمین».
- اگر API روی آدرس دیگری است، `NEXT_PUBLIC_API_URL` را برای اپ و داشبورد تنظیم کنید.

## بعد از هر تغییر اسکیما

`npx prisma db push` و سپس `npx prisma generate` را دوباره اجرا کنید.

## پنل ارائه‌دهنده

در همان داشبورد (پورت ۳۰۰۲)، صفحه‌ی ورود به‌طور پیش‌فرض برای ارائه‌دهنده است. مرکز تازه با «ثبت‌نام مرکز تازه» ساخته می‌شود و تا تأیید ادمین در اپ دیده نمی‌شود.

## پت‌شاپ

در نسخه‌ی اول غیرفعال است. برای برگرداندن: `SHOP_ENABLED=true` در بک‌اند، و خط‌های کامنت‌شده با عبارت «پت‌شاپ در نسخه‌ی اول» در اپ و داشبورد.

## در نسخه‌ی اول غیرفعال

اورژانس و ویزیت آنلاین (گفت‌وگوی خصوصی) نمایش داده نمی‌شوند. به‌جای آن «پرسش و پاسخ» عمومی است: هر کاربر می‌تواند پاسخ دهد و پاسخ دامپزشک کلینیک با نشان «نظر متخصص» می‌آید.
