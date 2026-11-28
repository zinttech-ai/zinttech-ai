export default function Avatar({
  url,
  name,
  size = 36,
}: {
  url?: string;
  name: string;
  size?: number;
}) {
  const initial = (name.trim()[0] || "?").toUpperCase();
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={url}
        alt=""
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-white/20 font-semibold"
      style={{ width: size, height: size }}
    >
      {initial}
    </div>
  );
}