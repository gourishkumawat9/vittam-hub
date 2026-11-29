import Image from "next/image";

import { PHOTOS, UNSPLASH_LICENSE_URL, type PhotoName } from "@/data/photos";
import { cn } from "@/lib/utils";

/** "Photo: Unsplash", linked to the licence. Sits on the photo's corner. */
export function PhotoCredit({ className, label = "Photo: Unsplash" }: { className?: string; label?: string }) {
  return (
    <a
      href={UNSPLASH_LICENSE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "rounded-sm bg-black/40 px-2 py-0.5 text-xs font-medium text-white/90 backdrop-blur-sm transition-colors hover:bg-black/60",
        className,
      )}
    >
      {label}
    </a>
  );
}

/**
 * A site photograph (data/photos.ts) filling its box, cropped with
 * object-cover around the photo's focus point, with its credit in the corner.
 * The box decides the size: give it a height or an aspect ratio.
 */
export function Photo({
  name,
  className,
  imageClassName,
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  credit = true,
  decorative = false,
}: {
  name: PhotoName;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes?: string;
  credit?: boolean;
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
      {credit && <PhotoCredit className="absolute bottom-2 right-2" />}
    </div>
  );
}
