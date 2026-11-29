import Image from "next/image";

type SiteLogoProps = {
  compact?: boolean;
  className?: string;
};

export function SiteLogo({ compact = false, className = "" }: SiteLogoProps) {
  return (
    <span className={`inline-flex items-center ${className}`}>
      <Image
        src="/icon.png"
        alt="StudyFlow Classique"
        width={248}
        height={226}
        className={`w-auto object-contain ${compact ? "h-8" : "h-10"}`}
      />
    </span>
  );
}
