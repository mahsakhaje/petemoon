# اپ اندروید پت‌مون

یک پوسته‌ی Flutter که وب‌اپ (`pet-services-app`) را در WebView نشان می‌دهد.

> این پروژه هنوز **بیلد و تست نشده است**.

## آماده‌سازی (یک بار)
```
cd pet-services-mobile
flutter create --platforms=android --org ir.petemoon --project-name petemoon .
flutter pub get
```
`flutter create` فایل‌های Gradle و بقیه‌ی اسکلت اندروید را می‌سازد و فایل‌های موجود را نگه می‌دارد. بعد از آن با `git diff` مطمئن شوید `lib/main.dart` و manifest تغییر نکرده‌اند.

## آزمایش روی شبیه‌ساز
بک‌اند و وب‌اپ را روی کامپیوتر اجرا کنید. وب‌اپ را با `NEXT_PUBLIC_API_URL=http://10.0.2.2:3001/api` بالا بیاورید تا شبیه‌ساز به بک‌اند برسد:
```
flutter run
```
اگر `CORS_ORIGINS` را تنظیم کرده‌اید، `http://10.0.2.2:3000` را هم به آن اضافه کنید.

## نسخه‌ی انتشار
نشانی باید `https` باشد (موقعیت مکانی و امنیت ورود به آن وابسته است).

۱. کلید امضا بسازید و **از آن نسخه‌ی پشتیبان نگه دارید**. بدون آن نمی‌توانید نسخه‌ی بعدی را منتشر کنید. کلید و `key.properties` را وارد گیت نکنید.
```
keytool -genkey -v -keystore ~/petemoon.jks -keyalg RSA -keysize 2048 -validity 10000 -alias petemoon
```
۲. امضا را طبق [راهنمای رسمی Flutter](https://docs.flutter.dev/deployment/android) در Gradle تنظیم کنید.

۳. بسازید:
```
flutter build apk --release --dart-define=APP_URL=https://your-domain.ir
```
خروجی در `build/app/outputs/flutter-apk/app-release.apk` است. آیکن فروشگاه در `store/icon-512.png` قرار دارد (موقت؛ با لوگوی خودتان عوض کنید).

پیش از ارسال به بازار و مایکت، شرایط انتشار فعلی هر دو را بخوانید.
