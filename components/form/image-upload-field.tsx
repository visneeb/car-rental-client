"use client";

import { Loader2, Upload, X } from "lucide-react";
import { useId, useState } from "react";
import { Thumbnail } from "@/components/shared/thumbnail";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/lib/api";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export function ImageUploadField({
  label,
  name,
  upload,
  error,
  initialUrl = "",
}: {
  label: string;
  name: string;
  upload: (file: File) => Promise<string>;
  error?: string;
  /** Photo already saved (edit form). */
  initialUrl?: string;
}) {
  const id = useId();
  const [url, setUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // TODO: if the user hits submit while this is still uploading, the car is saved
  // without a photo. Tell the parent (onBusyChange) so it can disable the button.
  // TODO: files from removed or abandoned uploads stay on the server; clean them up later.
  async function onPick(file: File | undefined) {
    if (!file) return;
    if (!TYPES.includes(file.type))
      return setProblem("Use a JPEG, PNG or WebP image");
    if (file.size > MAX_BYTES)
      return setProblem("Image must be 5 MB or smaller");
    setProblem(null);
    setBusy(true);
    try {
      setUrl(await upload(file));
    } catch (e) {
      setProblem(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const shown = problem ?? error;
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <input type="hidden" name={name} value={url} />
      {url ? (
        <div className="flex items-center gap-3">
          <Thumbnail
            key={url}
            url={url}
            className="h-20 w-32 rounded-md border"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setUrl("")}
          >
            <X /> Remove
          </Button>
        </div>
      ) : (
        <Button type="button" variant="outline" disabled={busy} asChild>
          <label htmlFor={id} className="w-fit cursor-pointer">
            {busy ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Upload aria-hidden />
            )}
            {busy ? "Uploading..." : "Upload photo"}
          </label>
        </Button>
      )}
      <input
        id={id}
        type="file"
        accept={TYPES.join(",")}
        className="sr-only"
        disabled={busy || !!url}
        onChange={(e) => {
          onPick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {shown && <p className="text-sm text-destructive">{shown}</p>}
    </div>
  );
}
