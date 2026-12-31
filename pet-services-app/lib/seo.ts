import type { Metadata } from 'next';
import { mediaUrl } from './api';
import { SITE_NAME } from './site';

export function pageMeta(title: string, description: string | null | undefined, path: string, image?: string | null): Metadata {
  const text = (description ?? '').replace(/\s+/g, ' ').trim().slice(0, 160) || undefined;
  return {
    title,
    description: text,
    alternates: { canonical: path },
    openGraph: { title, description: text, url: path, siteName: SITE_NAME, locale: 'fa_IR', type: 'website', ...(image ? { images: [mediaUrl(image)!] } : {}) },
  };
}
