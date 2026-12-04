import Image from "next/image";

import { PHOTOS, type PhotoName } from "@/data/photos";
import { cn } from "@/lib/utils";

/**
 * A site photograph (data/photos.ts) filling its box, cropped with
 * object-cover around the photo's focus point. Photos are credited on the
 * About page, not on the photo (owner's request, December 2026).
 * The box decides the size: give it a height or an aspect ratio.
 */
export function Photo({
  name,
  className,
  imageClassName,
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  decorative = false,
}: {
  name: PhotoName;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes?: string;
  /** Purely atmospheric: hidden from screen readers. */
  decorative?: boolean;
}) {
  const photo = PHOTOS[name];
  return (
    <div className={cn("relative overflow-hidden bg-brand-100", className)}>
      <Image
        src={photo.src}
        alt={decorative ? "" : photo.alt}
        fill
        unoptimized
        priority={priority}
        sizes={sizes}
        className={cn("object-cover", imageClassName)}
        style={photo.focus ? { objectPosition: photo.focus } : undefined}
      />
    </div>
  );
}
