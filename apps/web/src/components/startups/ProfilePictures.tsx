"use client";

import { uploadFile, useUpdateMyStartupPictures, type StartupProfile } from "@vittamhub/api-client";
import { MAX_PRODUCT_PICTURES, type UpdateStartupPicturesInput } from "@vittamhub/types";
import { Button, useToast } from "@vittamhub/ui";
import { Camera, Loader2, Plus, Star, Trash2 } from "@vittamhub/ui/icons";
import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";

import { ImageCropDialog } from "@/components/ImageCropDialog";
import { PICTURE_TYPES, pictureProblem, shrinkPicture } from "@/lib/pictures";
import { cn } from "@/lib/utils";

/** A cover or logo is cropped in the browser before upload, so a large phone photo is fine to pick. */
const MAX_CROP_SOURCE_BYTES = 20 * 1024 * 1024;
/** Product pictures are shrunk in the browser before upload; this is only what can be picked. */
const MAX_PRODUCT_SOURCE_BYTES = 25 * 1024 * 1024;

type Busy = "cover" | "logo" | "product" | null;

interface ProfilePicturesValue {
  startup: StartupProfile;
  busy: Busy;
  screenshots: string[];
  canAddProductPictures: boolean;
  chooseCover: () => void;
  chooseLogo: () => void;
  chooseProductPictures: () => void;
  removeCover: () => void;
  removeProductPicture: (url: string) => void;
  makeMainPicture: (url: string) => void;
}

const ProfilePicturesContext = createContext<ProfilePicturesValue | null>(null);

/** The founder's picture controls, or null for anyone else looking at the profile. */
export function useProfilePictures() {
  return useContext(ProfilePicturesContext);
}

function message(cause: unknown, fallback: string) {
  return cause instanceof Error && cause.message ? cause.message : fallback;
}

/**
 * Lets the founder change their pictures right on their public profile: the
 * cover across the top, the logo and the product pictures. Mount it only for
 * the profile's owner; the controls inside read it and stay hidden otherwise.
 *
 * Cover and logo are cropped first (the cover to a 4:1 band, the logo to a
 * square), product pictures are shrunk to a sensible size, and every change
 * saves at once, the same as the wizard would.
 */
export function ProfilePicturesProvider({ startup, children }: { startup: StartupProfile; children: ReactNode }) {
  const { toast } = useToast();
  const update = useUpdateMyStartupPictures();
  const [busy, setBusy] = useState<Busy>(null);
  const [cropping, setCropping] = useState<{ kind: "cover" | "logo"; file: File } | null>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const productInput = useRef<HTMLInputElement>(null);

  const screenshots = useMemo(() => startup.product?.screenshots ?? [], [startup.product?.screenshots]);
  const canAddProductPictures = screenshots.length < MAX_PRODUCT_PICTURES;

  const save = async (input: UpdateStartupPicturesInput, done: string) => {
    try {
      await update.mutateAsync(input);
      toast({ variant: "success", title: done });
    } catch (cause) {
      toast({ variant: "error", title: "That change didn't save", description: message(cause, "Please try again.") });
    }
  };

  const pickForCrop = (kind: "cover" | "logo", input: HTMLInputElement | null) => {
    const file = input?.files?.[0];
    if (input) input.value = "";
    if (!file) return;
    const problem = pictureProblem(file, MAX_CROP_SOURCE_BYTES);
    if (problem) {
      toast({ variant: "error", title: problem });
      return;
    }
    setCropping({ kind, file });
  };

  const uploadCropped = async (cropped: File) => {
    if (!cropping) return;
    const { kind } = cropping;
    setCropping(null);
    setBusy(kind);
    try {
      if (kind === "cover") {
        const url = await uploadFile(cropped, "pictures");
        await save({ coverImageUrl: url }, "Cover picture saved");
      } else {
        const url = await uploadFile(cropped, "logos");
        await save({ logoUrl: url }, "Logo saved");
      }
    } catch (cause) {
      toast({ variant: "error", title: "That picture couldn't be uploaded", description: message(cause, "Please try again.") });
    } finally {
      setBusy(null);
    }
  };

  const addProductPictures = async (input: HTMLInputElement | null) => {
    const picked = Array.from(input?.files ?? []);
    if (input) input.value = "";
    if (picked.length === 0) return;

    const room = MAX_PRODUCT_PICTURES - screenshots.length;
    const usable = picked.filter((file) => {
      const problem = pictureProblem(file, MAX_PRODUCT_SOURCE_BYTES);
      if (problem) toast({ variant: "error", title: problem });
      return !problem;
    });
    const files = usable.slice(0, room);
    if (usable.length > room) {
      toast({
        variant: "info",
        title: `A profile shows up to ${MAX_PRODUCT_PICTURES} product pictures`,
        description: room > 0 ? `The first ${room} you picked are being added.` : "Remove one to make room for another.",
      });
    }
    if (files.length === 0) return;

    setBusy("product");
    const added: string[] = [];
    try {
      for (const file of files) added.push(await uploadFile(await shrinkPicture(file), "pictures"));
    } catch (cause) {
      toast({ variant: "error", title: "A picture couldn't be uploaded", description: message(cause, "Please try again.") });
    }
    if (added.length > 0) {
      await save({ screenshots: [...screenshots, ...added] }, added.length === 1 ? "Product picture added" : `${added.length} product pictures added`);
    }
    setBusy(null);
  };

  const value: ProfilePicturesValue = {
    startup,
    busy,
    screenshots,
    canAddProductPictures,
    chooseCover: () => coverInput.current?.click(),
    chooseLogo: () => logoInput.current?.click(),
    chooseProductPictures: () => productInput.current?.click(),
    removeCover: () => void save({ coverImageUrl: null }, "Cover picture removed"),
    removeProductPicture: (url) => void save({ screenshots: screenshots.filter((shot) => shot !== url) }, "Product picture removed"),
    makeMainPicture: (url) => void save({ screenshots: [url, ...screenshots.filter((shot) => shot !== url)] }, "Main product picture changed"),
  };

  return (
    <ProfilePicturesContext.Provider value={value}>
      {children}
      <input ref={coverInput} type="file" accept={PICTURE_TYPES.join(",")} className="hidden" aria-hidden="true" tabIndex={-1} onChange={(e) => pickForCrop("cover", e.currentTarget)} />
      <input ref={logoInput} type="file" accept={PICTURE_TYPES.join(",")} className="hidden" aria-hidden="true" tabIndex={-1} onChange={(e) => pickForCrop("logo", e.currentTarget)} />
      <input
        ref={productInput}
        type="file"
        multiple
        accept={PICTURE_TYPES.join(",")}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => void addProductPictures(e.currentTarget)}
      />
      <ImageCropDialog
        file={cropping?.file ?? null}
        shape="square"
        aspect={cropping?.kind === "cover" ? 4 : 1}
        outputSize={cropping?.kind === "cover" ? 1600 : 512}
        // A logo keeps its transparency; a cover is a photo, so a smaller JPEG.
        outputType={cropping?.kind === "cover" ? "image/jpeg" : "image/png"}
        title={cropping?.kind === "cover" ? "Position your cover picture" : "Crop your logo"}
        onCancel={() => setCropping(null)}
        onApply={uploadCropped}
      />
    </ProfilePicturesContext.Provider>
  );
}

/** A white chip that sits on a picture: readable over any photo, and clearly something to press. */
const chip =
  "pointer-events-auto inline-flex h-8 items-center gap-2 rounded-button border border-border bg-surface/90 px-3 text-sm font-semibold text-action-ink shadow-xs backdrop-blur transition-colors hover:bg-surface disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2";

/** The founder's own cover picture, or the plain blue band when there isn't one. Owner controls sit in its top corner. */
export function ProfileCover({ coverImageUrl, children }: { coverImageUrl?: string | null; children?: ReactNode }) {
  const pictures = useProfilePictures();
  return (
    <div className="relative">
      {coverImageUrl ? (
        // A 4:1 band, as it was cropped; very wide screens trim a little from the top and bottom.
        // eslint-disable-next-line @next/next/no-img-element -- the founder's own uploaded picture
        <img src={coverImageUrl} alt="" className="block aspect-[4/1] max-h-80 min-h-32 w-full bg-brand-50 object-cover" />
      ) : (
        // No picture: the brand's light blue, never a stock photo standing in for the company.
        <div aria-hidden="true" className="relative h-32 overflow-hidden bg-gradient-to-r from-brand-100 via-brand-50 to-brand-200 dark:from-brand-950 dark:via-background-secondary dark:to-brand-900 sm:h-48">
          <div className="bg-grid-pattern absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>
      )}
      {children}
      {pictures && (
        <div className="pointer-events-none absolute inset-x-0 top-0">
          <div className="mx-auto flex max-w-content justify-end gap-2 px-6 py-4">
            <button type="button" className={chip} onClick={pictures.chooseCover} disabled={pictures.busy === "cover"}>
              {pictures.busy === "cover" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Camera className="h-4 w-4" aria-hidden="true" />}
              {pictures.busy === "cover" ? "Saving…" : coverImageUrl ? "Change cover" : "Add a cover picture"}
            </button>
            {coverImageUrl && pictures.busy !== "cover" && (
              <button type="button" className={chip} onClick={pictures.removeCover} aria-label="Remove cover picture">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Remove</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** The founder's way to change the logo, on the logo itself. */
export function LogoEditButton() {
  const pictures = useProfilePictures();
  if (!pictures) return null;
  const isBusy = pictures.busy === "logo";
  const label = pictures.startup.logoUrl ? "Change logo" : "Add a logo";
  return (
    <button
      type="button"
      onClick={pictures.chooseLogo}
      disabled={isBusy}
      aria-label={label}
      title={label}
      className={cn(chip, "absolute -bottom-2 -right-2 w-8 justify-center px-0")}
    >
      {isBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Camera className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}

/** "Add product pictures", wherever the owner may want it; nothing for anyone else. */
export function AddProductPicturesButton({ variant = "secondary", label = "Add product pictures" }: { variant?: "primary" | "secondary"; label?: string }) {
  const pictures = useProfilePictures();
  if (!pictures) return null;
  const isBusy = pictures.busy === "product";
  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={pictures.chooseProductPictures}
      isLoading={isBusy}
      disabled={!pictures.canAddProductPictures}
      title={pictures.canAddProductPictures ? undefined : `A profile shows up to ${MAX_PRODUCT_PICTURES} product pictures. Remove one to add another.`}
    >
      {!isBusy && <Plus className="h-4 w-4" aria-hidden="true" />}
      {isBusy ? "Uploading…" : label}
    </Button>
  );
}

/** On each product picture, for the owner: make it the main one, or take it off. */
export function ProductPictureActions({ url, isMain }: { url: string; isMain: boolean }) {
  const pictures = useProfilePictures();
  if (!pictures) return null;
  return (
    <div className="pointer-events-none absolute right-2 top-2 flex gap-2">
      {!isMain && (
        <button type="button" className={cn(chip, "w-8 justify-center px-0")} onClick={() => pictures.makeMainPicture(url)} aria-label="Make this the main picture" title="Make this the main picture">
          <Star className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      <button type="button" className={cn(chip, "w-8 justify-center px-0")} onClick={() => pictures.removeProductPicture(url)} aria-label="Remove this picture" title="Remove this picture">
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
