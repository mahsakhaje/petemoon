export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
/** Set NEXT_PUBLIC_APP_ENV=staging when building the test site: it shows a banner and stays out of search engines. */
export const IS_STAGING = process.env.NEXT_PUBLIC_APP_ENV === 'staging';
export const SITE_NAME = 'پت‌مون';
export const SITE_DESCRIPTION = 'رزرو آنلاین کلینیک دامپزشکی، پانسیون و مربی حیوانات خانگی، پارک‌های مناسب و مقاله‌های مراقبت.';
