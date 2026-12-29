import Link from 'next/link';

export default function Header({ title, back = '/' }: { title: string; back?: string }) {
  return (
    <div className="bg-gradient-to-br from-navy-700 to-navy-900 text-white px-6 py-6 flex items-center">
      <Link href={back} className="ml-4" aria-label="بازگشت">→</Link>
      <h1 className="text-xl font-bold">{title}</h1>
    </div>
  );
}
