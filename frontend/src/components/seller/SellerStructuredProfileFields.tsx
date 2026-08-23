import { Plus, Trash2 } from "lucide-react";
import {
  businessTypeOptions,
  countryOptions,
  flagIconUrl,
  phoneCodeOptions,
  socialPlatformOptions,
  type SocialContact,
} from "./sellerProfileOptions";

const controlClass = "h-10 w-full min-w-0 rounded-lg border border-[#26384b] bg-[#081522] px-3 text-[0.78rem] text-[#f3f7ff] outline-none transition focus:border-[#2f80ff]/70 focus:ring-2 focus:ring-[#2f80ff]/10";
const labelClass = "mb-1.5 block text-[0.67rem] font-semibold text-[#b9c6d8]";

type SellerStructuredProfileFieldsProps = {
  phoneCode: string;
  phoneNumber: string;
  phoneError?: string;
  businessTypeError?: string;
  countryError?: string;
  socialContacts: SocialContact[];
  businessType: string;
  country: string;
  onPhoneCodeChange: (value: string) => void;
  onPhoneNumberChange: (value: string) => void;
  onSocialContactsChange: (contacts: SocialContact[]) => void;
  onBusinessTypeChange: (value: string) => void;
  onCountryChange: (value: string) => void;
};

export function SellerStructuredProfileFields({
  phoneCode,
  phoneNumber,
  phoneError,
  businessTypeError,
  countryError,
  socialContacts,
  businessType,
  country,
  onPhoneCodeChange,
  onPhoneNumberChange,
  onSocialContactsChange,
  onBusinessTypeChange,
  onCountryChange,
}: SellerStructuredProfileFieldsProps) {
  const selectedPhone = phoneCodeOptions.find((option) => option.code === phoneCode) ?? phoneCodeOptions[0];

  const updateContact = (index: number, patch: Partial<SocialContact>) => {
    onSocialContactsChange(socialContacts.map((contact, contactIndex) => contactIndex === index ? { ...contact, ...patch } : contact));
  };

  return (
    <>
      <div className="min-w-0">
        <span className={labelClass}>Phone number <span className="text-[#f5b942]">*</span></span>
        <div className={`grid min-w-0 grid-cols-[112px_minmax(0,1fr)] overflow-hidden rounded-lg border bg-[#081522] transition focus-within:ring-2 ${phoneError ? "border-[#ef5350]/70 focus-within:ring-[#ef5350]/10" : "border-[#26384b] focus-within:border-[#2f80ff]/70 focus-within:ring-[#2f80ff]/10"}`}>
          <label className="relative flex min-w-0 items-center border-r border-[#26384b] pl-3">
            <img src={flagIconUrl(selectedPhone.flagCode)} alt="" className="h-[14px] w-5 shrink-0 rounded-[2px] object-cover" />
            <select value={phoneCode} onChange={(event) => onPhoneCodeChange(event.target.value)} aria-label="Phone country code" className="h-10 min-w-0 flex-1 appearance-none bg-transparent pl-2 pr-1 text-[0.72rem] font-semibold text-[#dbe6f5] outline-none">
              {phoneCodeOptions.map((option) => <option key={`${option.country}-${option.code}`} value={option.code} className="bg-[#0b1724]">{option.code}</option>)}
            </select>
          </label>
          <input type="tel" inputMode="tel" value={phoneNumber} onChange={(event) => onPhoneNumberChange(event.target.value.replace(/[^0-9 ()-]/g, ""))} placeholder="50 123 4567" className="h-10 min-w-0 bg-transparent px-3 text-[0.78rem] text-[#f3f7ff] outline-none placeholder:text-[#5f6d81]" />
        </div>
        {phoneError ? <span className="mt-1 block text-[0.62rem] text-[#ff8f8f]">{phoneError}</span> : null}
      </div>

      <div className="min-w-0">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[0.67rem] font-semibold text-[#b9c6d8]">Social media numbers</span>
          <button type="button" onClick={() => onSocialContactsChange([...socialContacts, { platform: "WhatsApp", number: "" }])} className="inline-flex items-center gap-1 text-[0.62rem] font-bold text-[#66a3ff] transition hover:text-[#8fc0ff]">
            <Plus className="h-3.5 w-3.5" /> Add another
          </button>
        </div>
        <div className="grid gap-2">
          {socialContacts.map((contact, index) => (
            <div key={index} className="grid min-w-0 grid-cols-[118px_minmax(0,1fr)_34px] gap-2">
              <select value={contact.platform} onChange={(event) => updateContact(index, { platform: event.target.value })} aria-label={`Social platform ${index + 1}`} className={`${controlClass} px-2 text-[0.7rem]`}>
                {socialPlatformOptions.map((platform) => <option key={platform} value={platform} className="bg-[#0b1724]">{platform}</option>)}
              </select>
              <input type="tel" inputMode="tel" value={contact.number} onChange={(event) => updateContact(index, { number: event.target.value })} placeholder="Phone, username, or profile URL" className={controlClass} />
              <button type="button" disabled={socialContacts.length === 1} onClick={() => onSocialContactsChange(socialContacts.filter((_, contactIndex) => contactIndex !== index))} aria-label={`Remove social contact ${index + 1}`} className="grid h-10 w-[34px] place-items-center rounded-lg border border-[#26384b] text-[#748195] transition hover:border-[#ef5350]/50 hover:text-[#ff8f8f] disabled:cursor-not-allowed disabled:opacity-35">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <label className="min-w-0">
        <span className={labelClass}>Business type <span className="text-[#f5b942]">*</span></span>
        <select value={businessType} onChange={(event) => onBusinessTypeChange(event.target.value)} className={`${controlClass} ${businessTypeError ? "!border-[#ef5350]/70" : ""}`}>
          <option value="" className="bg-[#0b1724]">Select business type</option>
          {businessTypeOptions.map((option) => <option key={option} value={option} className="bg-[#0b1724]">{option}</option>)}
        </select>
        {businessTypeError ? <span className="mt-1 block text-[0.62rem] text-[#ff8f8f]">{businessTypeError}</span> : null}
      </label>

      <label className="min-w-0">
        <span className={labelClass}>Country <span className="text-[#f5b942]">*</span></span>
        <select value={country} onChange={(event) => onCountryChange(event.target.value)} className={`${controlClass} ${countryError ? "!border-[#ef5350]/70" : ""}`}>
          {countryOptions.map((option) => <option key={option} value={option} className="bg-[#0b1724]">{option}</option>)}
        </select>
        {countryError ? <span className="mt-1 block text-[0.62rem] text-[#ff8f8f]">{countryError}</span> : null}
      </label>
    </>
  );
}
