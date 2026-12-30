import { notFound } from 'next/navigation';
// import ProviderDetail from '@/components/ProviderDetail';

// پت‌شاپ در نسخه‌ی اول غیرفعال است. To bring it back, restore the commented lines.
export default function Page() {
  notFound();
  // const { id } = await params;
  // return <ProviderDetail id={id} type="SHOP" />;
}
