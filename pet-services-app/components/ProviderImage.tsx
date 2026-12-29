export default function ProviderImage({ url, name, className }: { url: string | null; name: string; className: string }) {
  return url ? (
    <img src={url} alt={name} className={`object-cover ${className}`} />
  ) : (
    <div aria-hidden className={`bg-navy-100 flex items-center justify-center text-3xl ${className}`}>🐾</div>
  );
}
