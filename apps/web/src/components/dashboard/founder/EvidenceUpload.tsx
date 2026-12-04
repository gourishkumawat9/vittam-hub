"use client";

import { uploadFile, useUploadsEnabled } from "@vittamhub/api-client";
import { Button, Input } from "@vittamhub/ui";
import { FileText, Link2, Upload, X } from "@vittamhub/ui/icons";
import { useRef, useState } from "react";

import { externalHref } from "@/lib/safe-url";

const MAX_EVIDENCE_ITEMS = 6;

function isImageUrl(url: string) {
  return /\.(png|jpe?g|webp|gif)$/i.test(url);
}

interface EvidenceUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
}

/** Milestone "Evidence (optional)": photos uploaded to the public picture store, or links pasted in directly (a document goes in as a link). */
export function EvidenceUpload({ value, onChange }: EvidenceUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [linkDraft, setLinkDraft] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  // Off until file storage is switched on for the site (UploadsOffNotice says so).
  const uploadsEnabled = useUploadsEnabled();
  const [error, setError] = useState<string | null>(null);

  const atLimit = value.length >= MAX_EVIDENCE_ITEMS;

  const addUrl = (url: string) => {
    if (!url || value.includes(url)) return;
    onChange([...value, url]);
  };

  const removeUrl = (url: string) => onChange(value.filter((u) => u !== url));

  const handleFile = async (file: File | undefined) => {
    if (!file || atLimit) return;
    setError(null);
    setIsUploading(true);
    try {
      // A public picture folder: evidence is shown on the public profile, so it can't live with the private documents.
      const url = await uploadFile(file, "pictures");
      addUrl(url);
    } catch (cause) {
      setError(cause instanceof Error && cause.message ? cause.message : "Upload failed. Please try again");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const addLink = () => {
    const trimmed = linkDraft.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
    } catch {
      setError("Enter a valid link (https://…)");
      return;
    }
    addUrl(trimmed);
    setLinkDraft("");
    setError(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-text-primary">Evidence (optional)</span>
      <p className="text-xs text-text-secondary">Photos or links that back up this milestone. Anyone who can see your profile can open them.</p>

      {value.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {value.map((url) => (
            <li key={url} className="flex items-center gap-2 rounded-button border border-border px-3 py-1.5 text-xs">
              {isImageUrl(url) ? (
                // eslint-disable-next-line @next/next/no-img-element -- user-uploaded remote URL, thumbnail only
                <img src={url} alt="" className="h-6 w-6 rounded object-cover" />
              ) : (
                <FileText className="h-3.5 w-3.5 shrink-0 text-text-secondary" />
              )}
              <a href={externalHref(url)} target="_blank" rel="noreferrer" className="flex-1 truncate text-action-ink hover:underline">
                {url}
              </a>
              <button type="button" onClick={() => removeUrl(url)} aria-label="Remove evidence">
                <X className="h-3.5 w-3.5 text-text-secondary hover:text-danger-600" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {!atLimit && (
        <div className="flex gap-2">
          <Input
            placeholder="Paste a link…"
            value={linkDraft}
            onChange={(e) => setLinkDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLink())}
          />
          <Button type="button" size="sm" variant="secondary" onClick={addLink} aria-label="Add this link">
            <Link2 className="h-3.5 w-3.5" aria-hidden />
          </Button>
          {/* Links work today; photo uploads appear once file storage is switched on. */}
          {uploadsEnabled && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              isLoading={isUploading}
              onClick={() => inputRef.current?.click()}
              aria-label="Upload a photo"
            >
              {!isUploading && <Upload className="h-3.5 w-3.5" aria-hidden />}
            </Button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            tabIndex={-1}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      )}

      {error && <p className="text-xs text-danger-600">{error}</p>}
    </div>
  );
}
