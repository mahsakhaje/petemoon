export default function Rating({ value, count }: { value: number | null; count: number }) {
  return (
    <span className="text-sm text-gray-500">
      {value ? (
        <>
          <span className="text-orange-500">★</span>{' '}
          {value.toLocaleString('fa-IR', { maximumFractionDigits: 1 })} ({count.toLocaleString('fa-IR')} نظر)
        </>
      ) : (
        'هنوز نظری ثبت نشده'
      )}
    </span>
  );
}
