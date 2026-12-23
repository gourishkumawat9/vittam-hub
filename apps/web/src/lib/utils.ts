import { ApiClientError } from "@vittamhub/api-client";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes with conflict resolution — the standard `cn` helper used across @vittamhub/ui. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** True when a query failed because the record doesn't exist yet (e.g. a profile not created during onboarding). */
export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiClientError && error.status === 404;
}

const UPLOADED_PICTURE = /\/pictures\/[0-9a-f-]{36}\/[0-9a-f-]{36}$/i;

/** True for a picture: one uploaded to VittamHub (stored as /pictures/<member>/<id>, no file extension) or a pasted link that ends in one. */
export function isImageUrl(url: string): boolean {
  return UPLOADED_PICTURE.test(url) || /\.(png|jpe?g|webp|gif)$/i.test(url);
}
