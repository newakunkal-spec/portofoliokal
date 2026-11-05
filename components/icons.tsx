import { Github, Instagram, Mail } from "lucide-react";
import type { ComponentType } from "react";

export type IconComponent = ComponentType<{
  size?: number | string;
  className?: string;
}>;

export function TikTokIcon({
  size = 20,
  className,
}: {
  size?: number | string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.6 2h-3.2v12.4a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .8.1V8.4a6 6 0 1 0 5.2 5.9V8.7a7.3 7.3 0 0 0 4.2 1.3V6.8A4.3 4.3 0 0 1 16.6 2z" />
    </svg>
  );
}

/** Peta id sosial -> ikon. Dipakai di Hero dan Contact. */
export const socialIcons: Record<string, IconComponent> = {
  github: Github,
  instagram: Instagram,
  tiktok: TikTokIcon,
  email: Mail,
};
