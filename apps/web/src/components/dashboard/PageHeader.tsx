import { ArrowRight } from "@vittamhub/ui/icons";
import Link from "next/link";

import { Photo } from "@/components/Photo";
import type { PhotoName } from "@/data/photos";
import { cn } from "@/lib/utils";

/**
 * The top of every dashboard page: one title, one line of context, and the
 * page's actions on the right. Keeps every role's home reading the same way.
 */
export function PageHeader({
  title,
  description,
  meta,
  actions,
  photo,
  picture,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Small chips under the title (stage, verification, quota). */
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  /**
   * A photograph (data/photos.ts) beside the title. Used on each member's
   * home and on the directories, where a page opens a part of the product;
   * working pages (lists, settings) keep the plain header.
   */
  photo?: PhotoName;
  /** The member's own picture (a startup's product picture), shown in place of `photo` when there is one. */
  picture?: { src: string; alt: string } | null;
  className?: string;
}) {
  if (photo || picture) {
    const media = "h-48 sm:h-56 lg:order-2 lg:h-auto lg:min-h-[320px]";
    return (
      <header
        className={cn(
          "grid overflow-hidden rounded-card border border-border bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,42%)]",
          className,
        )}
      >
        {picture ? (
          <div className={cn("relative overflow-hidden bg-brand-50", media)}>
            {/* The whole picture, uncropped and framed: it is the founder's own product screen. */}
            <div className="absolute inset-0 flex items-center justify-center p-6 sm:p-8">
              {/* eslint-disable-next-line @next/next/no-img-element -- the member's own uploaded picture */}
              <img src={picture.src} alt={picture.alt} className="max-h-full max-w-full rounded-lg border border-border shadow-md" />
            </div>
          </div>
        ) : (
          photo && <Photo name={photo} priority decorative sizes="(min-width: 1024px) 40vw, 100vw" className={media} />
        )}
        <div className="flex min-w-0 flex-col justify-center gap-6 p-6 sm:p-8 lg:p-12">
          <div className="flex min-w-0 flex-col gap-4">
            <h1 className="heading-3">{title}</h1>
            {description && <p className="body-2 max-w-xl text-text-secondary">{description}</p>}
            {meta && <div className="flex flex-wrap items-center gap-2">{meta}</div>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-4">{actions}</div>}
        </div>
      </header>
    );
  }
  return (
    <header className={cn("flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="flex min-w-0 flex-col gap-2">
        <h1 className="heading-4">{title}</h1>
        {description && <p className="body-3 max-w-2xl text-text-secondary">{description}</p>}
        {meta && <div className="flex flex-wrap items-center gap-2 pt-2">{meta}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** A heading for a group of panels, with an optional "see all" link on the right. */
export function SectionHeader({
  title,
  description,
  href,
  linkLabel = "See all",
  id,
}: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  id?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <h2 id={id} className="heading-5">
          {title}
        </h2>
        {description && <p className="body-3 text-text-secondary">{description}</p>}
      </div>
      {href && <PanelLink href={href}>{linkLabel}</PanelLink>}
    </div>
  );
}

/** The quiet text link used in panel headers ("See all", "Open requests"). */
export function PanelLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex shrink-0 items-center gap-1 rounded-sm text-sm font-semibold text-action-ink transition-colors duration-300 ease-base hover:text-action-hover",
        className,
      )}
    >
      {children}
      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-base group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

/** A panel's own title row: an icon, a title and an optional link or badge on the right. */
export function PanelTitle({
  icon: Icon,
  title,
  right,
  as: Tag = "h3",
}: {
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>;
  title: string;
  right?: React.ReactNode;
  as?: "h2" | "h3";
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <Tag className="title-3 flex min-w-0 items-center gap-2">
        {Icon && <Icon className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />}
        <span>{title}</span>
      </Tag>
      {right}
    </div>
  );
}
