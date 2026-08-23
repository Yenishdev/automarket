import { Crosshair, LoaderCircle, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type PlacePrediction = {
  text: { toString: () => string };
  toPlace: () => { formattedAddress?: string; fetchFields: (request: { fields: string[] }) => Promise<void> };
};

type GoogleMapsApi = {
  maps: {
    importLibrary: (library: string) => Promise<{
      AutocompleteSuggestion: {
        fetchAutocompleteSuggestions: (request: Record<string, unknown>) => Promise<{ suggestions: Array<{ placePrediction?: PlacePrediction }> }>;
      };
      AutocompleteSessionToken: new () => object;
    }>;
    Geocoder: new () => {
      geocode: (request: { location: { lat: number; lng: number } }) => Promise<{ results: Array<{ formatted_address?: string }> }>;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleMapsApi;
  }
}

let mapsLoader: Promise<GoogleMapsApi> | null = null;

function loadGoogleMaps(apiKey: string): Promise<GoogleMapsApi> {
  if (window.google?.maps) return Promise.resolve(window.google);
  if (mapsLoader) return mapsLoader;

  mapsLoader = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-google-maps="seller-profile"]');
    const script = existing ?? document.createElement("script");
    script.dataset.googleMaps = "seller-profile";
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&loading=async`;
    script.onload = () => window.google?.maps ? resolve(window.google) : reject(new Error("Google Maps did not initialize."));
    script.onerror = () => reject(new Error("Google Maps could not be loaded."));
    if (!existing) document.head.appendChild(script);
  });

  return mapsLoader;
}

export function GoogleAddressField({ value, country, onChange }: { value: string; country: string; onChange: (value: string) => void }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() as string | undefined;
  const [isReady, setIsReady] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [suggestions, setSuggestions] = useState<PlacePrediction[]>([]);
  const [message, setMessage] = useState("");
  const sessionTokenRef = useRef<object | null>(null);

  useEffect(() => {
    if (!apiKey) return;
    loadGoogleMaps(apiKey).then(() => setIsReady(true)).catch((error) => setMessage(error instanceof Error ? error.message : "Google Maps is unavailable."));
  }, [apiKey]);

  useEffect(() => {
    if (!isReady || value.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      try {
        const places = await window.google!.maps.importLibrary("places");
        sessionTokenRef.current ??= new places.AutocompleteSessionToken();
        const response = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: value,
          sessionToken: sessionTokenRef.current,
          region: country === "United Arab Emirates" ? "ae" : undefined,
        });
        setSuggestions(response.suggestions.map((suggestion) => suggestion.placePrediction).filter((prediction): prediction is PlacePrediction => Boolean(prediction)).slice(0, 5));
      } catch {
        setSuggestions([]);
      }
    }, 280);

    return () => window.clearTimeout(timeout);
  }, [country, isReady, value]);

  const chooseSuggestion = async (prediction: PlacePrediction) => {
    const place = prediction.toPlace();
    await place.fetchFields({ fields: ["formattedAddress"] });
    onChange(place.formattedAddress || prediction.text.toString());
    setSuggestions([]);
    sessionTokenRef.current = null;
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMessage("Location detection is not supported by this browser.");
      return;
    }

    setIsLocating(true);
    setMessage("");
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        if (!apiKey) {
          const { latitude, longitude } = position.coords;
          onChange(`https://www.google.com/maps/search/?api=1&query=${latitude.toFixed(6)},${longitude.toFixed(6)}`);
          setMessage("Google Maps location captured.");
          return;
        }

        const maps = await loadGoogleMaps(apiKey);
        const response = await new maps.maps.Geocoder().geocode({
          location: { lat: position.coords.latitude, lng: position.coords.longitude },
        });
        const address = response.results[0]?.formatted_address;
        if (!address) throw new Error("No address was found for this location.");
        onChange(address);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Address detection failed.");
      } finally {
        setIsLocating(false);
      }
    }, () => {
      setMessage("Location permission was denied or unavailable.");
      setIsLocating(false);
    }, { enableHighAccuracy: true, timeout: 12000 });
  };

  return (
    <div className="relative min-w-0">
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66768b]" />
        <input value={value} onChange={(event) => { onChange(event.target.value); setMessage(""); }} placeholder="Search your showroom address" autoComplete="street-address" className="h-10 w-full min-w-0 rounded-lg border border-[#26384b] bg-[#081522] pl-9 pr-[126px] text-[0.78rem] text-[#f3f7ff] outline-none transition placeholder:text-[#5f6d81] focus:border-[#2f80ff]/70 focus:ring-2 focus:ring-[#2f80ff]/10" />
        <button type="button" onClick={useCurrentLocation} disabled={isLocating} className="absolute right-1.5 top-1/2 inline-flex h-7 -translate-y-1/2 items-center gap-1.5 rounded-md bg-[#142337] px-2.5 text-[0.62rem] font-bold text-[#8fc0ff] transition hover:bg-[#1a2c42] disabled:opacity-60">
          {isLocating ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Crosshair className="h-3.5 w-3.5" />}
          {isLocating ? "Detecting" : "Use location"}
        </button>
      </div>

      {suggestions.length ? (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-lg border border-[#30445b] bg-[#0b1724] p-1 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
          {suggestions.map((prediction, index) => (
            <button key={`${prediction.text.toString()}-${index}`} type="button" onClick={() => chooseSuggestion(prediction)} className="flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left text-[0.7rem] leading-5 text-[#dbe6f5] transition hover:bg-white/[0.06]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#66a3ff]" />
              {prediction.text.toString()}
            </button>
          ))}
          <p className="px-2.5 py-1 text-right text-[0.56rem] font-semibold text-[#66768b]">Powered by Google</p>
        </div>
      ) : null}
      <p className={`mt-1.5 text-[0.61rem] ${message ? "text-[#ff9f8f]" : "text-[#66768b]"}`}>
        {message || (apiKey ? "Search powered by Google Maps." : "Enter an address or capture the Google Maps location.")}
      </p>
    </div>
  );
}
