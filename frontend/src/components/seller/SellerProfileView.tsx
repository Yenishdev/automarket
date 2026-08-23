import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, LoaderCircle, Pencil, Save, ShieldCheck, Store, X } from "lucide-react";
import type { SellerDashboardData } from "./sellerDashboardTypes";
import { Badge, Card } from "./SellerDashboardPrimitives";
import { SellerProfileMediaField, validateProfileImage, type ProfileMediaKind } from "./SellerProfileMediaField";
import { GoogleAddressField } from "./GoogleAddressField";
import { SellerStructuredProfileFields } from "./SellerStructuredProfileFields";
import { parsePhoneNumber, parseSocialContacts, serializeSocialContacts, type SocialContact } from "./sellerProfileOptions";
import defaultSellerBanner from "../../assets/seller-banner-default.svg";

type ProfileDraft = {
  name: string;
  email: string;
  dealership_name: string;
  company_name: string;
  business_type: string;
  country: string;
  address: string;
};

type MediaState = {
  avatarFile: File | null;
  bannerFile: File | null;
  avatarPreview: string;
  bannerPreview: string;
  removeAvatar: boolean;
  removeBanner: boolean;
};

const inputClass = "h-10 w-full min-w-0 rounded-lg border border-[#26384b] bg-[#081522] px-3 text-[0.78rem] text-[#f3f7ff] outline-none transition placeholder:text-[#5f6d81] focus:border-[#2f80ff]/70 focus:ring-2 focus:ring-[#2f80ff]/10";
const labelClass = "mb-1.5 block text-[0.67rem] font-semibold text-[#b9c6d8]";

function createDraft(user?: SellerDashboardData["user"]): ProfileDraft {
  return {
    name: user?.name ?? "",
    email: user?.email ?? "",
    dealership_name: user?.dealership_name ?? "",
    company_name: user?.company_name ?? "",
    business_type: user?.business_type ?? "",
    country: user?.country ?? "United Arab Emirates",
    address: user?.address ?? "",
  };
}

export function SellerProfileView({
  user,
  status,
  isSaving,
  isSavingMedia,
  onSave,
  onSaveMedia,
  onBack,
}: {
  user?: SellerDashboardData["user"];
  status: "Verified" | "Pending Review";
  isSaving: boolean;
  isSavingMedia: boolean;
  onSave: (formData: FormData) => Promise<void>;
  onSaveMedia: (formData: FormData) => Promise<void>;
  onBack: () => void;
}) {
  const [draft, setDraft] = useState(() => createDraft(user));
  const initialPhone = parsePhoneNumber(user?.phone);
  const [phoneCode, setPhoneCode] = useState(initialPhone.code);
  const [phoneNumber, setPhoneNumber] = useState(initialPhone.number);
  const [socialContacts, setSocialContacts] = useState<SocialContact[]>(() => parseSocialContacts(user?.social_media_contact));
  const [isEditing, setIsEditing] = useState(false);
  const [media, setMedia] = useState<MediaState>({
    avatarFile: null,
    bannerFile: null,
    avatarPreview: user?.avatar_url ?? "",
    bannerPreview: user?.banner_image_url ?? "",
    removeAvatar: false,
    removeBanner: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileDraft | ProfileMediaKind | "phone" | "form", string>>>({});
  const blobUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    setDraft(createDraft(user));
    const nextPhone = parsePhoneNumber(user?.phone);
    setPhoneCode(nextPhone.code);
    setPhoneNumber(nextPhone.number);
    setSocialContacts(parseSocialContacts(user?.social_media_contact));
    setMedia((current) => ({
      avatarFile: null,
      bannerFile: null,
      avatarPreview: current.avatarFile ? current.avatarPreview : user?.avatar_url ?? "",
      bannerPreview: current.bannerFile ? current.bannerPreview : user?.banner_image_url ?? "",
      removeAvatar: false,
      removeBanner: false,
    }));
  }, [user]);

  useEffect(() => () => blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const initials = draft.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const resetEditor = () => {
    setDraft(createDraft(user));
    const nextPhone = parsePhoneNumber(user?.phone);
    setPhoneCode(nextPhone.code);
    setPhoneNumber(nextPhone.number);
    setSocialContacts(parseSocialContacts(user?.social_media_contact));
    setMedia({
      avatarFile: null,
      bannerFile: null,
      avatarPreview: user?.avatar_url ?? "",
      bannerPreview: user?.banner_image_url ?? "",
      removeAvatar: false,
      removeBanner: false,
    });
    setErrors({});
  };

  const updateField = (field: keyof ProfileDraft, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
  };

  const selectMedia = async (kind: ProfileMediaKind, file: File) => {
    const error = await validateProfileImage(file, kind);
    setErrors((current) => ({ ...current, [kind]: error ?? undefined, form: undefined }));

    if (error) {
      return;
    }

    const preview = URL.createObjectURL(file);
    blobUrlsRef.current.push(preview);
    setMedia((current) =>
      kind === "avatar"
        ? { ...current, avatarFile: file, avatarPreview: preview, removeAvatar: false }
        : { ...current, bannerFile: file, bannerPreview: preview, removeBanner: false },
    );

    const formData = new FormData();
    formData.append(kind, file);

    try {
      await onSaveMedia(formData);
      setMedia((current) => kind === "avatar" ? { ...current, avatarFile: null } : { ...current, bannerFile: null });
    } catch (saveError) {
      setErrors((current) => ({
        ...current,
        [kind]: saveError instanceof Error ? saveError.message : `${kind === "banner" ? "Banner" : "Profile image"} could not be saved.`,
      }));
      setMedia((current) => kind === "avatar"
        ? { ...current, avatarFile: null, avatarPreview: user?.avatar_url ?? "" }
        : { ...current, bannerFile: null, bannerPreview: user?.banner_image_url ?? "" });
    }
  };

  const removeMedia = async (kind: ProfileMediaKind) => {
    setErrors((current) => ({ ...current, [kind]: undefined }));
    setMedia((current) =>
      kind === "avatar"
        ? { ...current, avatarFile: null, avatarPreview: "", removeAvatar: true }
        : { ...current, bannerFile: null, bannerPreview: "", removeBanner: true },
    );

    const formData = new FormData();
    formData.append(kind === "avatar" ? "remove_avatar" : "remove_banner", "1");

    try {
      await onSaveMedia(formData);
      setMedia((current) => ({ ...current, removeAvatar: false, removeBanner: false }));
    } catch (removeError) {
      setErrors((current) => ({ ...current, [kind]: removeError instanceof Error ? removeError.message : "Image could not be removed." }));
      setMedia((current) => kind === "avatar"
        ? { ...current, avatarPreview: user?.avatar_url ?? "", removeAvatar: false }
        : { ...current, bannerPreview: user?.banner_image_url ?? "", removeBanner: false });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};

    if (!draft.name.trim()) nextErrors.name = "Seller name is required.";
    if (!/^\S+@\S+\.\S+$/.test(draft.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!phoneNumber.replace(/\D/g, "").length) nextErrors.phone = "Phone number is required.";
    if (!draft.dealership_name.trim()) nextErrors.dealership_name = "Showroom name is required.";
    if (!serializeSocialContacts(socialContacts)) nextErrors.form = "Add at least one social media contact.";
    if (!draft.business_type.trim()) nextErrors.business_type = "Business type is required.";
    if (!draft.country.trim()) nextErrors.country = "Country is required.";
    if (!draft.address.trim()) nextErrors.address = "Business address is required.";

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const formData = new FormData();
    Object.entries(draft).forEach(([key, value]) => formData.append(key, value.trim()));
    formData.append("phone", `${phoneCode} ${phoneNumber.trim()}`);
    formData.append("social_media_contact", serializeSocialContacts(socialContacts));
    if (media.avatarFile) formData.append("avatar", media.avatarFile);
    if (media.bannerFile) formData.append("banner", media.bannerFile);
    if (media.removeAvatar) formData.append("remove_avatar", "1");
    if (media.removeBanner) formData.append("remove_banner", "1");

    try {
      await onSave(formData);
      setErrors({});
      setIsEditing(false);
      setMedia((current) => ({ ...current, avatarFile: null, bannerFile: null, removeAvatar: false, removeBanner: false }));
    } catch (error) {
      setErrors((current) => ({ ...current, form: error instanceof Error ? error.message : "Profile could not be saved." }));
    }
  };

  const fields: Array<{ key: keyof ProfileDraft; label: string; placeholder: string; type?: string; required?: boolean }> = [
    { key: "name", label: "Seller name", placeholder: "Your full name", required: true },
    { key: "email", label: "Email address", placeholder: "seller@example.com", type: "email", required: true },
    { key: "dealership_name", label: "Showroom name", placeholder: "Desert Motors", required: true },
    { key: "company_name", label: "Legal company name", placeholder: "Registered business name" },
  ];

  const visibleDetails = [
    { label: "Seller name", value: draft.name },
    { label: "Email address", value: draft.email },
    { label: "Phone number", value: `${phoneCode} ${phoneNumber}`.trim() },
    { label: "Social media numbers", value: serializeSocialContacts(socialContacts) },
    { label: "Showroom name", value: draft.dealership_name },
    { label: "Legal company name", value: draft.company_name },
    { label: "Business type", value: draft.business_type },
    { label: "Country", value: draft.country },
    { label: "Business address", value: draft.address },
  ];

  return (
    <form onSubmit={handleSubmit} className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[1.05rem] font-bold text-white">Seller Profile</h2>
          <p className="mt-1 text-[0.72rem] text-[#8fa0b7]">Manage your public showroom identity and contact details.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isEditing ? (
            <button type="button" onClick={() => { resetEditor(); setIsEditing(false); }} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#30445b] bg-[#101c29] px-3 text-[0.72rem] font-semibold text-[#c7d3e5] transition hover:bg-[#172433]">
              <X className="h-4 w-4" />
              Cancel
            </button>
          ) : (
            <button type="button" onClick={() => setIsEditing(true)} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2f80ff] px-3 text-[0.72rem] font-bold text-white transition hover:bg-[#3d8aff]">
              <Pencil className="h-4 w-4" />
              Edit profile
            </button>
          )}
          <button type="button" onClick={onBack} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#203041] bg-[#101c29] px-3 text-[0.72rem] font-semibold text-[#c7d3e5] transition hover:bg-[#172433]">
            <ArrowLeft className="h-4 w-4" />
            Overview
          </button>
        </div>
      </div>

      <Card className="overflow-hidden !p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#2f80ff]/10 text-[#66a3ff]"><Store className="h-[18px] w-[18px]" /></span>
            <div className="min-w-0">
              <h3 className="text-[0.84rem] font-bold text-white">Showroom appearance</h3>
              <p className="mt-0.5 text-[0.65rem] text-[#748195]">Images save automatically and update across your seller workspace.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button type="button" onClick={() => setIsEditing(true)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#30445b] px-2.5 text-[0.65rem] font-semibold text-[#c7d3e5] transition hover:border-[#2f80ff]/60 hover:text-white">
                <Pencil className="h-3.5 w-3.5" />
                Edit images
              </button>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#59d46f]" />
              <Badge tone={status === "Verified" ? "green" : "yellow"}>{status}</Badge>
            </span>
          </div>
        </div>

        <div className="grid min-w-0 gap-3 p-3 sm:p-4 lg:grid-cols-[minmax(250px,0.65fr)_minmax(0,1.35fr)]">
          <SellerProfileMediaField kind="avatar" title="Profile image" description={isSavingMedia ? "Saving image..." : isEditing ? "JPG, PNG or WebP. Max 2 MB, minimum 200 x 200 px." : "Your seller account image."} previewUrl={media.avatarPreview} error={errors.avatar} initials={initials || "SE"} editable={isEditing && !isSavingMedia} onSelect={(file) => selectMedia("avatar", file)} onRemove={() => removeMedia("avatar")} />
          <SellerProfileMediaField kind="banner" title="Showroom banner" description={isSavingMedia ? "Saving banner..." : isEditing ? "JPG, PNG or WebP. Max 5 MB, minimum 800 x 180 px." : "The banner shown above your seller workspace."} previewUrl={media.bannerPreview || defaultSellerBanner} hasUploadedMedia={Boolean(media.bannerPreview)} error={errors.banner} editable={isEditing && !isSavingMedia} onSelect={(file) => selectMedia("banner", file)} onRemove={() => removeMedia("banner")} />
        </div>
      </Card>

      <Card className="!p-0">
        <div className="border-b border-white/[0.07] px-4 py-3 sm:px-5">
          <h3 className="text-[0.84rem] font-bold text-white">Business information</h3>
          <p className="mt-0.5 text-[0.65rem] text-[#748195]">Keep these details accurate for buyers and platform communication.</p>
        </div>
        {isEditing ? (
          <div className="grid min-w-0 grid-cols-1 gap-x-3 gap-y-3 p-4 sm:grid-cols-2 sm:p-5">
            {fields.map((field) => (
            <label key={field.key} className="min-w-0">
              <span className={labelClass}>{field.label}{field.required ? <span className="ml-1 text-[#f5b942]">*</span> : null}</span>
              <input type={field.type ?? "text"} value={draft[field.key]} onChange={(event) => updateField(field.key, event.target.value)} placeholder={field.placeholder} className={`${inputClass} ${errors[field.key] ? "!border-[#ef5350]/70" : ""}`} />
              {errors[field.key] ? <span className="mt-1 block text-[0.62rem] text-[#ff8f8f]">{errors[field.key]}</span> : null}
            </label>
            ))}
            <SellerStructuredProfileFields
              phoneCode={phoneCode}
              phoneNumber={phoneNumber}
              phoneError={errors.phone}
              businessTypeError={errors.business_type}
              countryError={errors.country}
              socialContacts={socialContacts}
              businessType={draft.business_type}
              country={draft.country}
              onPhoneCodeChange={(value) => { setPhoneCode(value); setErrors((current) => ({ ...current, phone: undefined })); }}
              onPhoneNumberChange={(value) => { setPhoneNumber(value); setErrors((current) => ({ ...current, phone: undefined })); }}
              onSocialContactsChange={setSocialContacts}
              onBusinessTypeChange={(value) => updateField("business_type", value)}
              onCountryChange={(value) => updateField("country", value)}
            />
            <label className="min-w-0 sm:col-span-2">
              <span className={labelClass}>Business address <span className="text-[#f5b942]">*</span></span>
              <GoogleAddressField value={draft.address} country={draft.country} onChange={(value) => updateField("address", value)} />
              {errors.address ? <span className="mt-1 block text-[0.62rem] text-[#ff8f8f]">{errors.address}</span> : null}
            </label>
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-px bg-white/[0.06] sm:grid-cols-2 xl:grid-cols-3">
            {visibleDetails.map((detail) => (
              <div key={detail.label} className={`min-w-0 bg-[#101c29] px-4 py-3.5 sm:px-5 ${detail.label === "Business address" ? "sm:col-span-2 xl:col-span-3" : ""}`}>
                <span className="block text-[0.61rem] font-bold uppercase tracking-[0.11em] text-[#66768b]">{detail.label}</span>
                <strong className="mt-1.5 block break-words text-[0.77rem] font-semibold text-[#dbe6f5]">{detail.value?.trim() || "Not provided"}</strong>
              </div>
            ))}
          </div>
        )}

        {isEditing ? <div className="flex flex-col-reverse items-stretch justify-between gap-2 border-t border-white/[0.07] px-4 py-3 sm:flex-row sm:items-center sm:px-5">
          <p className={`min-h-4 text-[0.65rem] ${errors.form ? "text-[#ff8f8f]" : "text-[#66768b]"}`}>{errors.form || "Changes are applied to your seller dashboard after saving."}</p>
          <button type="submit" disabled={isSaving} className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2f80ff] px-4 text-[0.72rem] font-bold text-white transition hover:bg-[#3d8aff] disabled:cursor-not-allowed disabled:opacity-60">
            {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSaving ? "Saving..." : "Save changes"}
          </button>
        </div> : null}
      </Card>
    </form>
  );
}
