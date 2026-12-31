# راهنمای استقرار

این راهنما برای **ریلیز** (از شاخه‌ی `main`) است. سرور تست: [environments.md](environments.md).

> این مراحل هنوز روی سرور واقعی **امتحان نشده‌اند**. اول روی یک سرور آزمایشی انجامشان دهید.

## پیش‌نیاز
- یک سرور لینوکسی با Docker، Node 20 و nginx
- یک دامنه با سه زیردامنه، مثلاً `app.`، `panel.` و `api.` (همه با HTTPS، مثلاً با certbot)
- کلید پنل کاوه‌نگار و خط ارسال

## ۱. یک بار، پیش از اولین استقرار: ساخت migration
پوشه‌ی `prisma/migrations` هنوز وجود ندارد و بدون آن هیچ جدولی روی سرور ساخته نمی‌شود. روی کامپیوتر خودتان، با یک دیتابیس خالی:
```bash
cd pet-services-backend
npx prisma migrate dev --name init
git add prisma/migrations && git commit -m "Add initial migration" && git push
```
از این به بعد هر تغییر اسکیما را با `migrate dev` ثبت کنید، نه `db push`.

## ۲. بک‌اند
در `pet-services-backend` فایل `.env` (بیرون از گیت):
```
POSTGRES_PASSWORD=...        # openssl rand -hex 24
JWT_SECRET=...               # openssl rand -hex 32
APP_ENV=production
CORS_ORIGINS=https://app.example.ir,https://panel.example.ir
KAVENEGAR_API_KEY=...
KAVENEGAR_SENDER=...
APP_URL=https://app.example.ir   # لینک داخل پیامک‌های یادآوری
```
```bash
docker compose up -d --build
docker compose logs -f api
```

## ۳. وب‌اپ و داشبورد
`NEXT_PUBLIC_API_URL` و `NEXT_PUBLIC_SITE_URL` هنگام **build** خوانده می‌شوند. `NEXT_PUBLIC_SITE_URL` آدرس عمومی سایت است و در sitemap و لینک‌های اشتراک استفاده می‌شود. اگر وب‌اپ و API روی یک سرورند، `API_URL_INTERNAL=http://127.0.0.1:3001/api` را هم هنگام اجرا بدهید.
```bash
cd pet-services-app && npm ci && NEXT_PUBLIC_API_URL=https://api.example.ir/api NEXT_PUBLIC_SITE_URL=https://app.example.ir npm run build
API_URL_INTERNAL=http://127.0.0.1:3001/api npm start -- -p 3000
cd ../pet-services-dashboard && npm ci && NEXT_PUBLIC_API_URL=https://api.example.ir/api npm run build
cp -r .next/static .next/standalone/.next/ && PORT=3002 node .next/standalone/server.js
```
برای اینکه همیشه روشن بمانند از `systemd` یا `pm2` استفاده کنید.

## ۴. nginx
هر زیردامنه را به پورت خودش proxy کنید (۳۰۰۰، ۳۰۰۲، ۳۰۰۱) و این دو را اضافه کنید:
```
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
client_max_body_size 6m;   # برای بارگذاری مجوز
```

## ۵. ادمین
در پنل، «ورود ادمین» را یک بار امتحان کنید تا کاربر ساخته شود، بعد:
```bash
docker compose exec db psql -U petuser -d pet_services -c "update \"User\" set \"isAdmin\"=true where phone='09xxxxxxxxx';"
```
اگر کاربر ساخته نشده بود، اول با همان شماره در وب‌اپ وارد شوید.

## ۶. پشتیبان‌گیری روزانه
دیتابیس مجوزها و اطلاعات کاربران را دارد. با cron هر شب ذخیره کنید، نسخه‌ای را بیرون از سرور نگه دارید و یک بار بازیابی را امتحان کنید:
```bash
docker compose exec -T db pg_dump -U petuser pet_services | gzip > backup-$(date +%F).sql.gz
```

## گوگل
بعد از استقرار، سایت را در Google Search Console ثبت و `https://app.example.ir/sitemap.xml` را معرفی کنید.

## پیش از عرضه
- [ ] متن صفحه‌های `/privacy` و `/terms` کامل و بررسی شود (بخش‌های داخل [ ])
- [ ] seed نمایشی اجرا **نشده** باشد
- [ ] پیامک ورود و رزرو با شماره‌ی واقعی امتحان شود
- [ ] یک رزرو کامل از اندروید تا پنل انجام شود

## پیامک‌های یادآوری
خود بک‌اند هر ۱۰ دقیقه، بین ۹ صبح تا ۹ شب، یک روز قبل از نوبت تأییدشده و یادآورهای حیوان پیامک می‌فرستد. با `SMS_NOTIFICATIONS=off` خاموش می‌شود. هزینه‌ی پیامک را در نظر بگیرید.
