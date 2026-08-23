export const phoneCodeOptions = [
  { flagCode: "ae", code: "+971", country: "United Arab Emirates" },
  { flagCode: "sa", code: "+966", country: "Saudi Arabia" },
  { flagCode: "qa", code: "+974", country: "Qatar" },
  { flagCode: "om", code: "+968", country: "Oman" },
  { flagCode: "bh", code: "+973", country: "Bahrain" },
  { flagCode: "kw", code: "+965", country: "Kuwait" },
  { flagCode: "in", code: "+91", country: "India" },
  { flagCode: "pk", code: "+92", country: "Pakistan" },
  { flagCode: "bd", code: "+880", country: "Bangladesh" },
  { flagCode: "eg", code: "+20", country: "Egypt" },
  { flagCode: "jo", code: "+962", country: "Jordan" },
  { flagCode: "lb", code: "+961", country: "Lebanon" },
  { flagCode: "tr", code: "+90", country: "Turkey" },
  { flagCode: "gb", code: "+44", country: "United Kingdom" },
  { flagCode: "us", code: "+1", country: "United States" },
  { flagCode: "ca", code: "+1", country: "Canada" },
  { flagCode: "au", code: "+61", country: "Australia" },
  { flagCode: "fr", code: "+33", country: "France" },
  { flagCode: "de", code: "+49", country: "Germany" },
  { flagCode: "ru", code: "+7", country: "Russia" },
] as const;

export const countryOptions = [
  "United Arab Emirates", "Saudi Arabia", "Qatar", "Oman", "Bahrain", "Kuwait",
  "India", "Pakistan", "Bangladesh", "Egypt", "Jordan", "Lebanon", "Turkey",
  "United Kingdom", "United States", "Canada", "Australia", "France", "Germany",
  "Russia", "Afghanistan", "Algeria", "Austria", "Belgium", "Brazil", "China",
  "Denmark", "Finland", "Greece", "Indonesia", "Ireland", "Italy", "Japan",
  "Malaysia", "Morocco", "Netherlands", "New Zealand", "Nigeria", "Norway",
  "Philippines", "Portugal", "Singapore", "South Africa", "South Korea", "Spain",
  "Sri Lanka", "Sweden", "Switzerland", "Thailand", "Ukraine", "Vietnam",
] as const;

export const businessTypeOptions = [
  "Showroom",
  "Individual Seller",
  "Authorized Dealer",
  "Independent Dealer",
  "Fleet Company",
  "Rental Company",
  "Other",
] as const;

export const socialPlatformOptions = [
  "WhatsApp",
  "Telegram",
  "Instagram",
  "Facebook",
  "TikTok",
  "Snapchat",
  "IMO",
  "Botim",
  "Other",
] as const;

export type SocialContact = { platform: string; number: string };

export function parsePhoneNumber(value: string | undefined): { code: string; number: string } {
  const normalized = value?.trim() ?? "";
  const match = [...phoneCodeOptions].sort((a, b) => b.code.length - a.code.length).find((option) => normalized.startsWith(option.code));

  return {
    code: match?.code ?? "+971",
    number: match ? normalized.slice(match.code.length).trim() : normalized,
  };
}

export function parseSocialContacts(value: string | undefined): SocialContact[] {
  const contacts = (value ?? "")
    .split("|")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const separator = entry.indexOf(":");
      return separator > -1
        ? { platform: entry.slice(0, separator).trim() || "WhatsApp", number: entry.slice(separator + 1).trim() }
        : { platform: "WhatsApp", number: entry };
    });

  return contacts.length ? contacts : [{ platform: "WhatsApp", number: "" }];
}

export function serializeSocialContacts(contacts: SocialContact[]): string {
  return contacts
    .filter((contact) => contact.number.trim())
    .map((contact) => `${contact.platform}: ${contact.number.trim()}`)
    .join(" | ");
}

export function flagIconUrl(flagCode: string): string {
  return `https://flagcdn.com/24x18/${flagCode}.png`;
}
