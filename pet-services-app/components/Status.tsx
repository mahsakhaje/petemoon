export default function Status({ error }: { error?: Error }) {
  return (
    <p className="px-6 py-10 text-center text-sm text-gray-500" role="status">
      {error ? 'ارتباط با سرور برقرار نشد.' : 'در حال بارگذاری…'}
    </p>
  );
}
