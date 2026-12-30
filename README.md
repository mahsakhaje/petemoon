# petemoon

- `pet-services-app`: customer app (Next.js)
- `pet-services-backend`: API (Express, Prisma, PostgreSQL)
- `pet-services-dashboard`: admin dashboard (Next.js)

## اجرای محلی

در `pet-services-backend` فایل `.env` بسازید:

```
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/pet_services
JWT_SECRET=یک-رشته‌ی-تصادفی-و-طولانی
PORT=3001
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
- برای ادمین‌شدن، یک بار وارد شوید و بعد `isAdmin` همان کاربر را در دیتابیس `true` کنید (مثلاً با `npx prisma studio`).
- اگر API روی آدرس دیگری است، `NEXT_PUBLIC_API_URL` را برای اپ و داشبورد تنظیم کنید.

## بعد از هر تغییر اسکیما

`npx prisma db push` و سپس `npx prisma generate` را دوباره اجرا کنید.

## پنل ارائه‌دهنده

در همان داشبورد (پورت ۳۰۰۲)، صفحه‌ی ورود به‌طور پیش‌فرض برای ارائه‌دهنده است. مرکز تازه با «ثبت‌نام مرکز تازه» ساخته می‌شود و تا تأیید ادمین در اپ دیده نمی‌شود.
