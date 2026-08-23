import { ImagePlus, Trash2, Upload } from "lucide-react";
import { useId, type ChangeEvent } from "react";

export type ProfileMediaKind = "avatar" | "banner";

const mediaRules = {
  avatar: { maxBytes: 2 * 1024 * 1024, minWidth: 200, minHeight: 200, sizeLabel: "2 MB", dimensions: "200 x 200 px" },
  banner: { maxBytes: 5 * 1024 * 1024, minWidth: 800, minHeight: 180, sizeLabel: "5 MB", dimensions: "800 x 180 px" },
} as const;

export async function validateProfileImage(file: File, kind: ProfileMediaKind): Promise<string | null> {
  const rule = mediaRules[kind];
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    return "Use a JPG, PNG, or WebP image.";
  }

  if (file.size > rule.maxBytes) {
    return `Image must be ${rule.sizeLabel} or smaller.`;
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const dimensions = await new Promise<{ width: number; height: number }>((resolve, reject) => {
      const image = new window.Image();
      image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
      image.onerror = () => reject(new Error("Image could not be read."));
      image.src = objectUrl;
    });

    if (dimensions.width < rule.minWidth || dimensions.height < rule.minHeight) {
      return `Image must be at least ${rule.dimensions}.`;
    }
  } catch {
    return "This image could not be read. Please choose another file.";
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  return null;
}

type SellerProfileMediaFieldProps = {
  kind: ProfileMediaKind;
  title: string;
  description: string;
  previewUrl: string;
  error?: string;
  initials?: string;
  editable?: boolean;
  hasUploadedMedia?: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
};

export function SellerProfileMediaField({
  kind,
  title,
  description,
  previewUrl,
  error,
  initials,
  editable = true,
  hasUploadedMedia = Boolean(previewUrl),
  onSelect,
  onRemove,
}: SellerProfileMediaFieldProps) {
  const inputId = useId();
  const isAvatar = kind === "avatar";

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file) {
      onSelect(file);
    }
  };

  return (
    <div className="min-w-0 rounded-xl border border-[#203041] bg-[#0d1824] p-3 sm:p-4">
      <div className={`grid min-w-0 items-center gap-3 ${isAvatar ? "grid-cols-[72px_minmax(0,1fr)]" : "grid-cols-1"}`}>
        <div
          className={
            isAvatar
              ? "grid h-[72px] w-[72px] shrink-0 place-items-center overflow-hidden rounded-full border border-white/10 bg-[#142337] text-base font-black text-white"
              : "relative h-[116px] w-full overflow-hidden rounded-lg border border-white/10 bg-[#081522] sm:h-[132px]"
          }
        >
          {previewUrl ? (
            <img src={previewUrl} alt={`${title} preview`} className="h-full w-full object-cover" />
          ) : isAvatar ? (
            initials || "SE"
          ) : (
            <span className="grid place-items-center gap-1 text-center text-[#66768b]">
              <ImagePlus className="h-5 w-5" />
              <span className="text-[0.64rem] font-semibold">No banner uploaded</span>
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="text-[0.82rem] font-bold text-[#f3f7ff]">{title}</h3>
          <p className="mt-1 text-[0.66rem] leading-5 text-[#8fa0b7]">{description}</p>
          {editable ? <div className="mt-2.5 flex flex-wrap gap-2">
            <label htmlFor={inputId} className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#2f80ff] px-3 text-[0.68rem] font-bold text-white transition hover:bg-[#3d8aff]">
              <Upload className="h-3.5 w-3.5" />
              {hasUploadedMedia ? "Replace" : "Upload"}
            </label>
            <input id={inputId} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleChange} />
            {hasUploadedMedia ? (
              <button type="button" onClick={onRemove} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#30445b] px-3 text-[0.68rem] font-semibold text-[#a8b3c2] transition hover:border-[#ef5350]/50 hover:text-[#ff8f8f]">
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            ) : null}
          </div> : null}
          {error ? <p className="mt-2 text-[0.65rem] font-medium text-[#ff8f8f]">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
