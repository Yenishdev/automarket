import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";

const languages = [
  { code: "en", short: "EN", label: "English", flagCode: "gb" },
  { code: "ar", short: "AR", label: "Arabic", flagCode: "ae" },
  { code: "hi", short: "HI", label: "Hindi", flagCode: "in" },
  { code: "ur", short: "UR", label: "Urdu", flagCode: "pk" },
  { code: "ru", short: "RU", label: "Russian", flagCode: "ru" },
  { code: "fr", short: "FR", label: "French", flagCode: "fr" },
] as const;

function getGTranslateLanguage() {
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/([a-z-]+)/i);
  return match?.[1]?.toLowerCase() ?? "en";
}

function LanguageFlag({ code }: { code: string }) {
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      alt=""
      className="h-[16px] w-[22px] rounded-[3px] object-cover ring-1 ring-white/10"
    />
  );
}

export function SellerLanguageSwitcher() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const selectedCode = getGTranslateLanguage();
  const selectedLanguage = languages.find((language) => language.code === selectedCode) ?? languages[0];

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const selectLanguage = (languageCode: string) => {
    setIsOpen(false);

    if (languageCode === selectedCode) {
      return;
    }

    const cookieValue = languageCode === "en" ? "" : `/en/${languageCode}`;
    const hostname = window.location.hostname;
    const secure = window.location.protocol === "https:" ? " Secure;" : "";

    document.cookie = `googtrans=${cookieValue}; path=/; SameSite=Lax;${secure}`;

    if (hostname && hostname !== "localhost" && hostname !== "127.0.0.1") {
      document.cookie = `googtrans=${cookieValue}; path=/; domain=${hostname}; SameSite=Lax;${secure}`;
      document.cookie = `googtrans=${cookieValue}; path=/; domain=.${hostname}; SameSite=Lax;${secure}`;
    }

    window.localStorage.removeItem("seller-language");
    window.location.reload();
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        className="flex h-10 items-center gap-2 rounded-lg border border-[#203041] bg-[#101c29] px-2.5 text-[#dbe6f5] transition hover:border-[#30445b] hover:bg-[#172433]"
        aria-label="Change language"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <LanguageFlag code={selectedLanguage.flagCode} />
        <span className="text-[0.68rem] font-bold">{selectedLanguage.short}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-[#748195] transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-[calc(100%+8px)] z-[60] w-[202px] overflow-hidden rounded-xl border border-[#203041] bg-[#0b1724] p-1.5 shadow-[0_20px_55px_rgba(0,0,0,0.48)]">
          <div className="flex items-center gap-2 border-b border-white/[0.07] px-2.5 py-2 text-[0.68rem] font-bold text-white">
            <Languages className="h-3.5 w-3.5 text-[#66a3ff]" />
            Language
          </div>

          {languages.map((language) => (
            <button
              key={language.code}
              type="button"
              className={`mt-1 grid h-9 w-full grid-cols-[24px_minmax(0,1fr)_26px_16px] items-center gap-2 rounded-lg px-2 text-left text-[0.73rem] transition ${
                selectedLanguage.code === language.code
                  ? "bg-[#2f80ff]/10 text-white"
                  : "text-[#c7d3e5] hover:bg-white/[0.055] hover:text-white"
              }`}
              onClick={() => selectLanguage(language.code)}
            >
              <LanguageFlag code={language.flagCode} />
              <span>{language.label}</span>
              <span className="text-[0.58rem] font-black text-[#66768b]">{language.short}</span>
              {selectedLanguage.code === language.code ? <Check className="h-3.5 w-3.5 text-[#59d46f]" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
