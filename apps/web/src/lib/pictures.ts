/** The picture types the public folders take (the API checks the same list). */
export const PICTURE_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** The most a stored picture may weigh; the API refuses anything larger. */
export const MAX_STORED_PICTURE_BYTES = 5 * 1024 * 1024;

/** The longest side a product picture is kept at. Wider than any screen shows it. */
export const MAX_PICTURE_EDGE = 2400;

/** Why a picked file can't be used, or null when it can. */
export function pictureProblem(file: File, maxSourceBytes: number): string | null {
  if (!PICTURE_TYPES.includes(file.type)) return `"${file.name}" isn't a JPG, PNG or WebP picture`;
  if (file.size > maxSourceBytes) return `"${file.name}" is over ${Math.round(maxSourceBytes / (1024 * 1024))} MB. Pick a smaller one`;
  return null;
}

/** The size to draw a `width` × `height` picture at so its longest side is at most `maxEdge`. */
export function fitWithin(width: number, height: number, maxEdge: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxEdge) return { width, height };
  const ratio = maxEdge / longest;
  return { width: Math.round(width * ratio), height: Math.round(height * ratio) };
}

/**
 * A picture ready to store: as it is when it's already small enough, or
 * redrawn in the browser at most `MAX_PICTURE_EDGE` wide and saved as WebP
 * (JPEG where the browser can't write WebP). A phone photo of 8 MB becomes a
 * few hundred kilobytes, so it fits the storage limit and loads quickly.
 */
export async function shrinkPicture(file: File): Promise<File> {
  const bitmap = await loadImage(file);
  const size = fitWithin(bitmap.width, bitmap.height, MAX_PICTURE_EDGE);
  if (file.size <= MAX_STORED_PICTURE_BYTES && size.width === bitmap.width) return file;

  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't resize pictures");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size.width, size.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap.image, 0, 0, size.width, size.height);

  for (const type of ["image/webp", "image/jpeg"]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.86));
    // A browser that can't write the type hands back a PNG instead.
    if (blob && blob.type === type && blob.size <= MAX_STORED_PICTURE_BYTES) {
      const name = `${file.name.replace(/\.[^.]+$/, "") || "picture"}.${type === "image/webp" ? "webp" : "jpg"}`;
      return new File([blob], name, { type });
    }
  }
  throw new Error(`"${file.name}" couldn't be made small enough. Try a smaller picture`);
}

function loadImage(file: File): Promise<{ image: HTMLImageElement; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ image, width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`"${file.name}" couldn't be opened as a picture`));
    };
    image.src = url;
  });
}
