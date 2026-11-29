import Image from "next/image";

export default function Logo({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt="Zinttech AI"
      width={445}
      height={332}
      priority
      className={className}
    />
  );
}