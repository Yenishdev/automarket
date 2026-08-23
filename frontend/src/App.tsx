import { useEffect, useState, type FormEvent } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AdminDashboardPage } from "./components/admin/AdminDashboardPage";
import { SellerDashboardPage, type SellerDashboardData } from "./components/seller/SellerDashboardPage";
import { AdminLoginPage } from "./components/auth/AdminLoginPage";
import { BrokerLoginPage } from "./components/auth/BrokerLoginPage";
import { SellerLoginPage } from "./components/auth/SellerLoginPage";
import { SellerListingDetailsPage } from "./components/seller/SellerListingDetailsPage";
import { SellerRegistrationPage } from "./components/auth/SellerRegistrationPage";

type SellerDraft = {
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  dealershipName: string;
  businessType: string;
  address: string;
  country: string;
  password: string;
  confirmPassword: string;
};

type SocialContact = {
  platform: string;
  number: string;
};

type LoginDraft = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type ForgotPasswordDraft = {
  email: string;
};

type ResetPasswordDraft = {
  email: string;
  token: string;
  password: string;
  confirmPassword: string;
};

type AdminLoginDraft = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type BrokerLoginDraft = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type SellerFieldErrorKey =
  | "fullName"
  | "email"
  | "phone"
  | "dealershipName"
  | "socialMedia"
  | "address"
  | "password"
  | "confirmPassword";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api";
const ADMIN_TOKEN_KEY = "uae_auto_bazaar_admin_token";
const BROKER_TOKEN_KEY = "uae_auto_bazaar_broker_token";
const SELLER_TOKEN_KEY = "uae_auto_bazaar_seller_token";

const countryCodeOptions = [
  { flagCode: "ae", code: "+971", country: "United Arab Emirates" },
  { flagCode: "sa", code: "+966", country: "Saudi Arabia" },
  { flagCode: "qa", code: "+974", country: "Qatar" },
  { flagCode: "om", code: "+968", country: "Oman" },
  { flagCode: "bh", code: "+973", country: "Bahrain" },
  { flagCode: "kw", code: "+965", country: "Kuwait" },
  { flagCode: "in", code: "+91", country: "India" },
  { flagCode: "gb", code: "+44", country: "United Kingdom" },
  { flagCode: "us", code: "+1", country: "United States" },
  { flagCode: "ca", code: "+1", country: "Canada" },
  { flagCode: "au", code: "+61", country: "Australia" },
  { flagCode: "fr", code: "+33", country: "France" },
  { flagCode: "de", code: "+49", country: "Germany" },
  { flagCode: "it", code: "+39", country: "Italy" },
  { flagCode: "tr", code: "+90", country: "Turkey" },
  { flagCode: "pk", code: "+92", country: "Pakistan" },
  { flagCode: "bd", code: "+880", country: "Bangladesh" },
  { flagCode: "eg", code: "+20", country: "Egypt" },
  { flagCode: "ma", code: "+212", country: "Morocco" },
  { flagCode: "ng", code: "+234", country: "Nigeria" },
  { flagCode: "za", code: "+27", country: "South Africa" },
];

const countryOptions = [
  { flagCode: "ae", name: "United Arab Emirates" },
  { flagCode: "sa", name: "Saudi Arabia" },
  { flagCode: "qa", name: "Qatar" },
  { flagCode: "om", name: "Oman" },
  { flagCode: "bh", name: "Bahrain" },
  { flagCode: "kw", name: "Kuwait" },
  { flagCode: "in", name: "India" },
  { flagCode: "gb", name: "United Kingdom" },
  { flagCode: "us", name: "United States" },
  { flagCode: "ca", name: "Canada" },
  { flagCode: "au", name: "Australia" },
  { flagCode: "fr", name: "France" },
  { flagCode: "de", name: "Germany" },
  { flagCode: "it", name: "Italy" },
  { flagCode: "tr", name: "Turkey" },
  { flagCode: "pk", name: "Pakistan" },
  { flagCode: "bd", name: "Bangladesh" },
  { flagCode: "eg", name: "Egypt" },
  { flagCode: "ma", name: "Morocco" },
  { flagCode: "ng", name: "Nigeria" },
  { flagCode: "za", name: "South Africa" },
  { flagCode: "af", name: "Afghanistan" },
  { flagCode: "al", name: "Albania" },
  { flagCode: "dz", name: "Algeria" },
  { flagCode: "ad", name: "Andorra" },
  { flagCode: "ao", name: "Angola" },
  { flagCode: "ag", name: "Antigua and Barbuda" },
  { flagCode: "ar", name: "Argentina" },
  { flagCode: "am", name: "Armenia" },
  { flagCode: "at", name: "Austria" },
  { flagCode: "az", name: "Azerbaijan" },
  { flagCode: "bs", name: "Bahamas" },
  { flagCode: "bb", name: "Barbados" },
  { flagCode: "by", name: "Belarus" },
  { flagCode: "be", name: "Belgium" },
  { flagCode: "bz", name: "Belize" },
  { flagCode: "bj", name: "Benin" },
  { flagCode: "bt", name: "Bhutan" },
  { flagCode: "bo", name: "Bolivia" },
  { flagCode: "ba", name: "Bosnia and Herzegovina" },
  { flagCode: "bw", name: "Botswana" },
  { flagCode: "br", name: "Brazil" },
  { flagCode: "bn", name: "Brunei" },
  { flagCode: "bg", name: "Bulgaria" },
  { flagCode: "bf", name: "Burkina Faso" },
  { flagCode: "bi", name: "Burundi" },
  { flagCode: "kh", name: "Cambodia" },
  { flagCode: "cm", name: "Cameroon" },
  { flagCode: "cv", name: "Cape Verde" },
  { flagCode: "cf", name: "Central African Republic" },
  { flagCode: "td", name: "Chad" },
  { flagCode: "cl", name: "Chile" },
  { flagCode: "cn", name: "China" },
  { flagCode: "co", name: "Colombia" },
  { flagCode: "km", name: "Comoros" },
  { flagCode: "cg", name: "Congo" },
  { flagCode: "cr", name: "Costa Rica" },
  { flagCode: "hr", name: "Croatia" },
  { flagCode: "cu", name: "Cuba" },
  { flagCode: "cy", name: "Cyprus" },
  { flagCode: "cz", name: "Czech Republic" },
  { flagCode: "dk", name: "Denmark" },
  { flagCode: "dj", name: "Djibouti" },
  { flagCode: "dm", name: "Dominica" },
  { flagCode: "do", name: "Dominican Republic" },
  { flagCode: "ec", name: "Ecuador" },
  { flagCode: "sv", name: "El Salvador" },
  { flagCode: "gq", name: "Equatorial Guinea" },
  { flagCode: "er", name: "Eritrea" },
  { flagCode: "ee", name: "Estonia" },
  { flagCode: "sz", name: "Eswatini" },
  { flagCode: "et", name: "Ethiopia" },
  { flagCode: "fj", name: "Fiji" },
  { flagCode: "fi", name: "Finland" },
  { flagCode: "ga", name: "Gabon" },
  { flagCode: "gm", name: "Gambia" },
  { flagCode: "ge", name: "Georgia" },
  { flagCode: "gh", name: "Ghana" },
  { flagCode: "gr", name: "Greece" },
  { flagCode: "gd", name: "Grenada" },
  { flagCode: "gt", name: "Guatemala" },
  { flagCode: "gn", name: "Guinea" },
  { flagCode: "gw", name: "Guinea-Bissau" },
  { flagCode: "gy", name: "Guyana" },
  { flagCode: "ht", name: "Haiti" },
  { flagCode: "hn", name: "Honduras" },
  { flagCode: "hu", name: "Hungary" },
  { flagCode: "is", name: "Iceland" },
  { flagCode: "id", name: "Indonesia" },
  { flagCode: "ir", name: "Iran" },
  { flagCode: "iq", name: "Iraq" },
  { flagCode: "ie", name: "Ireland" },
  { flagCode: "jm", name: "Jamaica" },
  { flagCode: "jp", name: "Japan" },
  { flagCode: "jo", name: "Jordan" },
  { flagCode: "kz", name: "Kazakhstan" },
  { flagCode: "ke", name: "Kenya" },
  { flagCode: "ki", name: "Kiribati" },
  { flagCode: "kp", name: "North Korea" },
  { flagCode: "kr", name: "South Korea" },
  { flagCode: "xk", name: "Kosovo" },
  { flagCode: "kg", name: "Kyrgyzstan" },
  { flagCode: "la", name: "Laos" },
  { flagCode: "lv", name: "Latvia" },
  { flagCode: "lb", name: "Lebanon" },
  { flagCode: "ls", name: "Lesotho" },
  { flagCode: "lr", name: "Liberia" },
  { flagCode: "ly", name: "Libya" },
  { flagCode: "li", name: "Liechtenstein" },
  { flagCode: "lt", name: "Lithuania" },
  { flagCode: "lu", name: "Luxembourg" },
  { flagCode: "mg", name: "Madagascar" },
  { flagCode: "mw", name: "Malawi" },
  { flagCode: "my", name: "Malaysia" },
  { flagCode: "mv", name: "Maldives" },
  { flagCode: "ml", name: "Mali" },
  { flagCode: "mt", name: "Malta" },
  { flagCode: "mh", name: "Marshall Islands" },
  { flagCode: "mr", name: "Mauritania" },
  { flagCode: "mu", name: "Mauritius" },
  { flagCode: "mx", name: "Mexico" },
  { flagCode: "fm", name: "Micronesia" },
  { flagCode: "md", name: "Moldova" },
  { flagCode: "mc", name: "Monaco" },
  { flagCode: "mn", name: "Mongolia" },
  { flagCode: "me", name: "Montenegro" },
  { flagCode: "mz", name: "Mozambique" },
  { flagCode: "mm", name: "Myanmar" },
  { flagCode: "na", name: "Namibia" },
  { flagCode: "nr", name: "Nauru" },
  { flagCode: "np", name: "Nepal" },
  { flagCode: "nl", name: "Netherlands" },
  { flagCode: "nz", name: "New Zealand" },
  { flagCode: "ni", name: "Nicaragua" },
  { flagCode: "ne", name: "Niger" },
  { flagCode: "mk", name: "North Macedonia" },
  { flagCode: "no", name: "Norway" },
  { flagCode: "ps", name: "Palestine" },
  { flagCode: "pa", name: "Panama" },
  { flagCode: "pg", name: "Papua New Guinea" },
  { flagCode: "py", name: "Paraguay" },
  { flagCode: "pe", name: "Peru" },
  { flagCode: "ph", name: "Philippines" },
  { flagCode: "pl", name: "Poland" },
  { flagCode: "pt", name: "Portugal" },
  { flagCode: "ro", name: "Romania" },
  { flagCode: "ru", name: "Russia" },
  { flagCode: "rw", name: "Rwanda" },
  { flagCode: "kn", name: "Saint Kitts and Nevis" },
  { flagCode: "lc", name: "Saint Lucia" },
  { flagCode: "vc", name: "Saint Vincent and the Grenadines" },
  { flagCode: "ws", name: "Samoa" },
  { flagCode: "sm", name: "San Marino" },
  { flagCode: "st", name: "Sao Tome and Principe" },
  { flagCode: "sn", name: "Senegal" },
  { flagCode: "rs", name: "Serbia" },
  { flagCode: "sc", name: "Seychelles" },
  { flagCode: "sl", name: "Sierra Leone" },
  { flagCode: "sg", name: "Singapore" },
  { flagCode: "sk", name: "Slovakia" },
  { flagCode: "si", name: "Slovenia" },
  { flagCode: "sb", name: "Solomon Islands" },
  { flagCode: "so", name: "Somalia" },
  { flagCode: "es", name: "Spain" },
  { flagCode: "lk", name: "Sri Lanka" },
  { flagCode: "sd", name: "Sudan" },
  { flagCode: "sr", name: "Suriname" },
  { flagCode: "se", name: "Sweden" },
  { flagCode: "ch", name: "Switzerland" },
  { flagCode: "sy", name: "Syria" },
  { flagCode: "tw", name: "Taiwan" },
  { flagCode: "tj", name: "Tajikistan" },
  { flagCode: "tz", name: "Tanzania" },
  { flagCode: "th", name: "Thailand" },
  { flagCode: "tl", name: "Timor-Leste" },
  { flagCode: "tg", name: "Togo" },
  { flagCode: "to", name: "Tonga" },
  { flagCode: "tt", name: "Trinidad and Tobago" },
  { flagCode: "tn", name: "Tunisia" },
  { flagCode: "tm", name: "Turkmenistan" },
  { flagCode: "tv", name: "Tuvalu" },
  { flagCode: "ug", name: "Uganda" },
  { flagCode: "ua", name: "Ukraine" },
  { flagCode: "uy", name: "Uruguay" },
  { flagCode: "uz", name: "Uzbekistan" },
  { flagCode: "vu", name: "Vanuatu" },
  { flagCode: "va", name: "Vatican City" },
  { flagCode: "ve", name: "Venezuela" },
  { flagCode: "vn", name: "Vietnam" },
  { flagCode: "ye", name: "Yemen" },
  { flagCode: "zm", name: "Zambia" },
  { flagCode: "zw", name: "Zimbabwe" },
];

const socialMediaOptions = ["WhatsApp", "Telegram", "Imo", "Botim"];

const emptySellerDraft: SellerDraft = {
  fullName: "",
  email: "",
  countryCode: "+971",
  phone: "",
  dealershipName: "",
  businessType: "Showroom",
  address: "",
  country: "United Arab Emirates",
  password: "",
  confirmPassword: "",
};

const emptySocialContact: SocialContact = {
  platform: "WhatsApp",
  number: "",
};

function flagIconUrl(flagCode: string) {
  return `https://flagcdn.com/24x18/${flagCode.toLowerCase()}.png`;
}

async function fetchJson<T>(path: string, token?: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: token
      ? {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        }
      : {
          Accept: "application/json",
        },
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

async function postJson<T>(path: string, body: unknown, token?: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (!response.ok) {
    const message = typeof payload.message === "string" ? payload.message : `Request failed: ${response.status}`;
    const error = new Error(message) as Error & {
      status?: number;
      payload?: Record<string, unknown>;
    };
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload as T;
}

async function postFormData<T>(path: string, body: FormData, token: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body,
  });

  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (!response.ok) {
    const validationErrors = payload.errors && typeof payload.errors === "object"
      ? Object.values(payload.errors as Record<string, unknown>).flat().find((value) => typeof value === "string")
      : null;
    const message = typeof validationErrors === "string"
      ? validationErrors
      : typeof payload.message === "string"
        ? payload.message
        : `Request failed: ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem(ADMIN_TOKEN_KEY);
  });
  const [adminSessionUser, setAdminSessionUser] = useState<{
    name?: string;
    email?: string;
    role?: string;
    status?: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [brokerToken, setBrokerToken] = useState<string | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem(BROKER_TOKEN_KEY);
  });
  const [brokerSessionUser, setBrokerSessionUser] = useState<NonNullable<SellerDashboardData["user"]> | null>(null);
  const [brokerDashboardData, setBrokerDashboardData] = useState<SellerDashboardData | null>(null);
  const [isBrokerDashboardLoading, setIsBrokerDashboardLoading] = useState(false);
  const [sellerToken, setSellerToken] = useState<string | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem(SELLER_TOKEN_KEY);
  });
  const [sellerSessionUser, setSellerSessionUser] = useState<NonNullable<SellerDashboardData["user"]> | null>(null);
  const [sellerDashboardData, setSellerDashboardData] = useState<SellerDashboardData | null>(null);
  const [isSellerDashboardLoading, setIsSellerDashboardLoading] = useState(false);
  const [isUpdatingSellerProfile, setIsUpdatingSellerProfile] = useState(false);
  const [isUpdatingSellerProfileMedia, setIsUpdatingSellerProfileMedia] = useState(false);
  const [adminLoginDraft, setAdminLoginDraft] = useState<AdminLoginDraft>({
    email: "",
    password: "",
    rememberMe: true,
  });
  const [isAdminLoggingIn, setIsAdminLoggingIn] = useState(false);
  const [brokerLoginDraft, setBrokerLoginDraft] = useState<BrokerLoginDraft>({
    email: "",
    password: "",
    rememberMe: true,
  });
  const [isBrokerLoggingIn, setIsBrokerLoggingIn] = useState(false);
  const [sellerDraft, setSellerDraft] = useState<SellerDraft>(emptySellerDraft);
  const [socialContacts, setSocialContacts] = useState<SocialContact[]>([emptySocialContact]);
  const [sellerFieldErrors, setSellerFieldErrors] = useState<Partial<Record<SellerFieldErrorKey, string>>>({});
  const [otpRequestId, setOtpRequestId] = useState<number | null>(null);
  const [debugOtp, setDebugOtp] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [isOtpPanelOpen, setIsOtpPanelOpen] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isCompletingRegistration, setIsCompletingRegistration] = useState(false);
  const [otpStatus, setOtpStatus] = useState("");
  const [loginDraft, setLoginDraft] = useState<LoginDraft>(() => {
    const state = location.state as { email?: string; message?: string } | null;

    return {
      email: state?.email ?? "",
      password: "",
      rememberMe: true,
    };
  });
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [forgotPasswordDraft, setForgotPasswordDraft] = useState<ForgotPasswordDraft>({
    email: "",
  });
  const [forgotPasswordResetLink, setForgotPasswordResetLink] = useState("");
  const [isSendingForgotPassword, setIsSendingForgotPassword] = useState(false);
  const [resetPasswordDraft, setResetPasswordDraft] = useState<ResetPasswordDraft>({
    email: "",
    token: "",
    password: "",
    confirmPassword: "",
  });
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [topbarTime, setTopbarTime] = useState(() => new Date());
  const isLoadingDashboard = false;
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [activeSidebarSection, setActiveSidebarSection] = useState("dashboard");
  const [activeDashboardRange, setActiveDashboardRange] = useState<"day" | "week" | "month" | "quarterly" | "yearly">(
    "week",
  );
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isPhoneCodeOpen, setIsPhoneCodeOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [sellerDashboardRefreshKey, setSellerDashboardRefreshKey] = useState(0);
  const [brokerDashboardRefreshKey, setBrokerDashboardRefreshKey] = useState(0);
  const isSellerDashboardRoute = location.pathname.startsWith("/seller-dashboard");
  const isBrokerDashboardRoute = location.pathname.startsWith("/broker-dashboard");

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setToastMessage("");
    }, 2800);

    return () => window.clearTimeout(timeout);
  }, [toastMessage]);

  useEffect(() => {
    if (location.pathname !== "/seller-login") {
      if (location.pathname !== "/seller-reset-password") {
        return;
      }

      const params = new URLSearchParams(location.search);

      setResetPasswordDraft({
        email: params.get("email") ?? "",
        token: params.get("token") ?? "",
        password: "",
        confirmPassword: "",
      });
      return;
    }

    const state = location.state as { email?: string; message?: string } | null;

    setLoginDraft({
      email: state?.email ?? "",
      password: "",
      rememberMe: true,
    });
    setIsForgotPasswordOpen(false);
    setForgotPasswordResetLink("");
    setForgotPasswordDraft({
      email: state?.email ?? "",
    });

    if (state?.message) {
      setToastMessage(state.message);
    }
  }, [location.pathname, location.search, location.state]);

  useEffect(() => {
    if (location.pathname !== "/admin-login") {
      return;
    }

    setAdminLoginDraft((current) => ({
      ...current,
      email: current.email || "",
      password: "",
      rememberMe: true,
    }));

    const state = location.state as { message?: string } | null;

    if (state?.message) {
      setToastMessage(state.message);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname !== "/broker-login") {
      return;
    }

    setBrokerLoginDraft((current) => ({
      ...current,
      email: current.email || "",
      password: "",
      rememberMe: true,
    }));

    const state = location.state as { message?: string } | null;

    if (state?.message) {
      setToastMessage(state.message);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname === "/seller-login" && sellerToken) {
      navigate("/seller-dashboard", { replace: true });
    }
  }, [location.pathname, navigate, sellerToken]);

  useEffect(() => {
    if (location.pathname === "/broker-login" && brokerToken) {
      navigate("/broker-dashboard", { replace: true });
    }
  }, [brokerToken, location.pathname, navigate]);

  useEffect(() => {
    if (location.pathname !== "/admin-login" || !adminToken) {
      return;
    }

    const state = location.state as { returnTo?: string } | null;
    navigate(state?.returnTo || "/admin-dashboard", { replace: true });
  }, [adminToken, location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!sellerToken) {
      setSellerSessionUser(null);
      setSellerDashboardData(null);
      return;
    }

    let alive = true;

      fetchJson<{ user?: SellerDashboardData["user"] }>("/auth/seller/me", sellerToken)
        .then((response) => {
          if (alive) {
            setSellerSessionUser(response.user ?? null);
          }
      })
      .catch(() => {
        if (alive) {
          window.localStorage.removeItem(SELLER_TOKEN_KEY);
          setSellerToken(null);
          setSellerSessionUser(null);

          if (window.location.pathname.startsWith("/seller-dashboard")) {
            navigate("/seller-login", {
              replace: true,
              state: { message: "Please sign in to continue." },
            });
          }
        }
      });

    return () => {
      alive = false;
    };
  }, [navigate, sellerToken]);

  useEffect(() => {
    if (!brokerToken) {
      setBrokerSessionUser(null);
      setBrokerDashboardData(null);
      return;
    }

    let alive = true;

    fetchJson<{ user?: SellerDashboardData["user"] }>("/auth/broker/me", brokerToken)
      .then((response) => {
        if (alive) {
          setBrokerSessionUser(response.user ?? null);
        }
      })
      .catch(() => {
        if (alive) {
          window.localStorage.removeItem(BROKER_TOKEN_KEY);
          setBrokerToken(null);
          setBrokerSessionUser(null);

          if (window.location.pathname.startsWith("/broker-dashboard")) {
            navigate("/broker-login", {
              replace: true,
              state: { message: "Please sign in to continue." },
            });
          }
        }
      });

    return () => {
      alive = false;
    };
  }, [brokerToken, navigate]);

  useEffect(() => {
    if (!sellerToken || !sellerSessionUser?.id || !isSellerDashboardRoute) {
      setSellerDashboardData(null);
      setIsSellerDashboardLoading(false);
      return;
    }

    let alive = true;
    setIsSellerDashboardLoading(true);

    fetchJson<SellerDashboardData>(`/dashboards/seller/${sellerSessionUser.id}`, sellerToken)
      .then((response) => {
        if (alive) {
          setSellerDashboardData(response);
        }
      })
      .catch(() => {
        if (alive) {
          setSellerDashboardData(null);
        }
      })
      .finally(() => {
        if (alive) {
          setIsSellerDashboardLoading(false);
        }
      });

    return () => {
      alive = false;
    };
  }, [isSellerDashboardRoute, sellerDashboardRefreshKey, sellerSessionUser?.id, sellerToken]);

  useEffect(() => {
    if (!brokerToken || !brokerSessionUser?.id || !isBrokerDashboardRoute) {
      setBrokerDashboardData(null);
      setIsBrokerDashboardLoading(false);
      return;
    }

    let alive = true;
    setIsBrokerDashboardLoading(true);

    fetchJson<SellerDashboardData>(`/dashboards/broker/${brokerSessionUser.id}`, brokerToken)
      .then((response) => {
        if (alive) {
          setBrokerDashboardData(response);
        }
      })
      .catch(() => {
        if (alive) {
          setBrokerDashboardData(null);
        }
      })
      .finally(() => {
        if (alive) {
          setIsBrokerDashboardLoading(false);
        }
      });

    return () => {
      alive = false;
    };
  }, [brokerDashboardRefreshKey, brokerSessionUser?.id, brokerToken, isBrokerDashboardRoute]);

  useEffect(() => {
    if (!isSellerDashboardRoute) {
      return;
    }

    const refreshSellerDashboard = () => {
      setSellerDashboardRefreshKey((current) => current + 1);
    };

    const handleFocus = () => {
      refreshSellerDashboard();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refreshSellerDashboard();
      }
    };

    window.addEventListener("seller-dashboard:refresh", refreshSellerDashboard as EventListener);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("seller-dashboard:refresh", refreshSellerDashboard as EventListener);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isSellerDashboardRoute]);

  useEffect(() => {
    if (!isBrokerDashboardRoute) {
      return;
    }

    const refreshBrokerDashboard = () => {
      setBrokerDashboardRefreshKey((current) => current + 1);
    };

    const handleFocus = () => {
      refreshBrokerDashboard();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refreshBrokerDashboard();
      }
    };

    window.addEventListener("broker-dashboard:refresh", refreshBrokerDashboard as EventListener);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("broker-dashboard:refresh", refreshBrokerDashboard as EventListener);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isBrokerDashboardRoute]);

  useEffect(() => {
    if (!adminToken) {
      return;
    }

    let alive = true;

    fetchJson<{ user?: { name?: string; email?: string; role?: string; status?: string } }>(
      "/auth/admin/me",
      adminToken,
    )
      .then((response) => {
        if (alive) {
          setAdminSessionUser(response.user ?? null);
        }
      })
      .catch(() => {
        if (alive) {
          window.localStorage.removeItem(ADMIN_TOKEN_KEY);
          setAdminToken(null);
          setAdminSessionUser(null);
          if (location.pathname === "/admin-dashboard") {
            navigate("/admin-login", {
              replace: true,
              state: {
                message: "Please sign in to continue.",
                returnTo: `${location.pathname}${location.hash}`,
              },
            });
          }
        }
      });

    return () => {
      alive = false;
    };
  }, [adminToken, location.pathname, navigate]);

  useEffect(() => {
    const id = window.setInterval(() => setTopbarTime(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!showProfileMenu) {
      return;
    }

    const handleWindowClick = () => {
      setShowProfileMenu(false);
    };

    window.addEventListener("click", handleWindowClick);
    return () => window.removeEventListener("click", handleWindowClick);
  }, [showProfileMenu]);

  useEffect(() => {
    if (!isOtpPanelOpen || otpCountdown <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setOtpCountdown((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isOtpPanelOpen, otpCountdown]);

  useEffect(() => {
    if (!isOtpPanelOpen && !isForgotPasswordOpen && !isMobileSidebarOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isForgotPasswordOpen, isMobileSidebarOpen, isOtpPanelOpen]);

  async function handleAdminLogout() {
    if (!adminToken) {
      navigate("/admin-login", { replace: true });
      return;
    }

    try {
      await postJson<{ message?: string }>("/auth/admin/logout", {}, adminToken);
    } catch {
      // Ignore logout errors and clear local session anyway.
    } finally {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
      setAdminToken(null);
      setAdminSessionUser(null);
      navigate("/admin-login", {
        replace: true,
        state: { message: "You have been signed out." },
      });
    }
  }

  async function handleSellerLogout() {
    if (sellerToken) {
      try {
        await postJson<{ message?: string }>("/auth/seller/logout", {}, sellerToken);
      } catch {
        // Ignore logout errors and clear the local session anyway.
      }
    }

    window.localStorage.removeItem(SELLER_TOKEN_KEY);
    setSellerToken(null);
    setSellerSessionUser(null);
    navigate("/seller-login", {
      replace: true,
      state: { message: "You have been signed out." },
    });
  }

  async function handleBrokerLogout() {
    if (brokerToken) {
      try {
        await postJson<{ message?: string }>("/auth/broker/logout", {}, brokerToken);
      } catch {
        // Ignore logout errors and clear the local session anyway.
      }
    }

    window.localStorage.removeItem(BROKER_TOKEN_KEY);
    setBrokerToken(null);
    setBrokerSessionUser(null);
    setBrokerDashboardData(null);
    navigate("/broker-login", {
      replace: true,
      state: { message: "You have been signed out." },
    });
  }

  async function handleSellerProfileUpdate(formData: FormData) {
    if (!sellerToken) {
      throw new Error("Please sign in again to update your profile.");
    }

    setIsUpdatingSellerProfile(true);

    try {
      const response = await postFormData<{ message?: string; user?: SellerDashboardData["user"] }>(
        "/auth/seller/profile",
        formData,
        sellerToken,
      );

      if (response.user) {
        setSellerSessionUser((current) => ({ ...current, ...response.user }));
        setSellerDashboardData((current) => current ? { ...current, user: { ...current.user, ...response.user } } : current);
      }

      setSellerDashboardRefreshKey((current) => current + 1);
      setToastMessage(response.message || "Profile updated successfully.");
    } finally {
      setIsUpdatingSellerProfile(false);
    }
  }

  async function handleSellerProfileMediaUpdate(formData: FormData) {
    if (!sellerToken) {
      throw new Error("Please sign in again to update your images.");
    }

    setIsUpdatingSellerProfileMedia(true);

    try {
      const response = await postFormData<{ message?: string; user?: SellerDashboardData["user"] }>(
        "/auth/seller/profile/media",
        formData,
        sellerToken,
      );

      if (response.user) {
        setSellerSessionUser((current) => ({ ...current, ...response.user }));
        setSellerDashboardData((current) => current ? { ...current, user: { ...current.user, ...response.user } } : current);
      }

      setSellerDashboardRefreshKey((current) => current + 1);
      setToastMessage(response.message || "Profile image updated.");
    } finally {
      setIsUpdatingSellerProfileMedia(false);
    }
  }

  const selectedPhoneCode =
    countryCodeOptions.find((option) => option.code === sellerDraft.countryCode) ??
    countryCodeOptions[0];

  const selectedCountry =
    countryOptions.find((option) => option.name === sellerDraft.country) ?? countryOptions[0];

  async function sendSellerOtpRequest() {
    setIsSendingOtp(true);

    try {
      const response = await postJson<{
        message: string;
        otp_request_id: number;
        expires_at?: string;
        debug_otp?: string | null;
      }>("/auth/seller/otp/send", {
        email: sellerDraft.email,
      });

      setOtpRequestId(response.otp_request_id);
      setDebugOtp(response.debug_otp ?? "");
      setOtpInput(response.debug_otp ?? "");
      setIsOtpPanelOpen(true);
      setOtpStatus(
        response.debug_otp
          ? "Development OTP generated. Enter the code and verify."
          : "OTP sent. Check your inbox and enter the code below.",
      );
      setToastMessage(
        response.debug_otp
          ? `Development OTP generated for ${sellerDraft.email}.`
          : response.message || `OTP sent to ${sellerDraft.email}. Please check your inbox.`,
      );

      if (response.expires_at) {
        const expiresAt = new Date(response.expires_at).getTime();
        const secondsLeft = Math.max(Math.ceil((expiresAt - Date.now()) / 1000), 0);
        setOtpCountdown(secondsLeft);
      } else {
        setOtpCountdown(60);
      }

      return response;
    } finally {
      setIsSendingOtp(false);
    }
  }

  async function handleSellerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Partial<Record<SellerFieldErrorKey, string>> = {};

    if (!sellerDraft.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!sellerDraft.email.trim()) {
      nextErrors.email = "Email is required.";
    }

    if (!sellerDraft.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    }

    if (!sellerDraft.dealershipName.trim()) {
      nextErrors.dealershipName = "Dealership name is required.";
    }

    if (!socialContacts.some((contact) => contact.number.trim().length > 0)) {
      nextErrors.socialMedia = "Add at least one social media number.";
    }

    if (!sellerDraft.address.trim()) {
      nextErrors.address = "Address or Google Maps URL is required.";
    }

    if (!sellerDraft.password.trim()) {
      nextErrors.password = "Password is required.";
    }

    if (!sellerDraft.confirmPassword.trim()) {
      nextErrors.confirmPassword = "Please confirm the password.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setSellerFieldErrors(nextErrors);
      setToastMessage("Please fill the fields marked with *.");
      return;
    }

    if (sellerDraft.password !== sellerDraft.confirmPassword) {
      setSellerFieldErrors({
        confirmPassword: "Passwords do not match.",
      });
      setToastMessage("Seller registration passwords do not match.");
      return;
    }

    setSellerFieldErrors({});

    try {
      await sendSellerOtpRequest();
    } catch (error) {
      setToastMessage(error instanceof Error ? error.message : "Unable to send OTP right now.");
    }
  }

  function addSocialContact() {
    setSocialContacts((current) => [...current, { ...emptySocialContact }]);
    setSellerFieldErrors((current) => ({ ...current, socialMedia: undefined }));
  }

  function updateSocialContact(index: number, field: keyof SocialContact, value: string) {
    setSocialContacts((current) =>
      current.map((contact, contactIndex) =>
        contactIndex === index ? { ...contact, [field]: value } : contact,
      ),
    );

    if (field === "number" && value.trim().length > 0) {
      setSellerFieldErrors((current) => ({ ...current, socialMedia: undefined }));
    }
  }

  function removeSocialContact(index: number) {
    setSocialContacts((current) => {
      if (current.length === 1) {
        return current;
      }

      return current.filter((_, contactIndex) => contactIndex !== index);
    });
  }

  async function resendSellerOtp() {
    if (!sellerDraft.email) {
      setToastMessage("Add an email address before requesting OTP.");
      return;
    }

    setOtpInput("");
    setDebugOtp("");
    setOtpStatus("Requesting a new OTP...");
    setToastMessage(`Requesting a new OTP for ${sellerDraft.email}...`);

    try {
      await sendSellerOtpRequest();
    } catch (error) {
      setToastMessage(error instanceof Error ? error.message : "Unable to resend OTP right now.");
    }
  }

  async function verifySellerOtp() {
    if (!otpRequestId) {
      setToastMessage("Request an OTP first.");
      return;
    }

    if (!otpInput.trim()) {
      setToastMessage("Please enter the OTP code.");
      return;
    }

    setIsVerifyingOtp(true);
    setOtpStatus("Verifying OTP...");

    try {
      const verified = await postJson<{
        message: string;
        otp_request_id: number;
      }>("/auth/seller/otp/verify", {
        otp_request_id: otpRequestId,
        code: otpInput.trim(),
      });

      setOtpStatus("OTP verified. Creating seller account...");
      setToastMessage(verified.message || "OTP verified successfully.");
      setIsCompletingRegistration(true);

      const socialMediaContact = socialContacts
        .map((contact) => `${contact.platform}: ${contact.number}`.trim())
        .filter(Boolean)
        .join(" | ");

      const registration = await postJson<{
        message: string;
      }>("/auth/seller/register", {
        full_name: sellerDraft.fullName,
        email: sellerDraft.email,
        phone: `${sellerDraft.countryCode} ${sellerDraft.phone}`.trim(),
        dealership_name: sellerDraft.dealershipName,
        social_media_contact: socialMediaContact || null,
        business_type: sellerDraft.businessType,
        address: sellerDraft.address,
        city: null,
        country: sellerDraft.country,
        otp_request_id: verified.otp_request_id,
        password: sellerDraft.password,
        password_confirmation: sellerDraft.confirmPassword,
      });

      setOtpStatus("Seller account created successfully.");
      setToastMessage(registration.message || "Seller registration completed successfully.");
      const registeredEmail = sellerDraft.email;
      setSellerDraft(emptySellerDraft);
      setSocialContacts([{ ...emptySocialContact }]);
      setOtpInput("");
      setDebugOtp("");
      setOtpRequestId(null);
      setOtpCountdown(0);
      setIsOtpPanelOpen(false);
      setOtpStatus("");
      navigate("/seller-login", {
        replace: true,
        state: {
          email: registeredEmail,
          message: "Account created successfully. Please sign in.",
        },
      });
    } catch (error) {
      setOtpStatus(error instanceof Error ? error.message : "OTP verification failed.");
      setToastMessage(error instanceof Error ? error.message : "OTP verification failed.");
    } finally {
      setIsVerifyingOtp(false);
      setIsCompletingRegistration(false);
    }
  }

  function clearSellerFieldError(field: SellerFieldErrorKey) {
    setSellerFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      return {
        ...current,
        [field]: undefined,
      };
    });
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setToastMessage("Current location is not available in this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
        setSellerDraft((current) => ({
          ...current,
          address: mapsUrl,
        }));
        setToastMessage("Google Maps location captured into the address field.");
      },
      () => {
        setToastMessage("Unable to access your current location.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function handleSellerLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!loginDraft.email.trim() || !loginDraft.password.trim()) {
      setToastMessage("Please enter your email and password.");
      return;
    }

    setIsLoggingIn(true);
    setToastMessage("Signing in...");

    try {
      const response = await postJson<{
        message: string;
        access_token: string;
        token_type: string;
        expires_at: string;
        user?: {
          name?: string;
          email?: string;
          status?: string;
        };
      }>("/auth/seller/login", {
        email: loginDraft.email,
        password: loginDraft.password,
        remember_me: loginDraft.rememberMe,
      });

      window.localStorage.setItem(SELLER_TOKEN_KEY, response.access_token);
      setSellerToken(response.access_token);
      setSellerSessionUser({
        name: response.user?.name,
        email: response.user?.email,
        status: response.user?.status,
      });
      setToastMessage(
        response.message || `Welcome back${response.user?.name ? `, ${response.user.name}` : ""}.`,
      );
    } catch (error) {
      const maybeError = error as Error & { status?: number; payload?: Record<string, unknown> };
      const status = maybeError.status;
      const responseStatus = typeof maybeError.payload?.status === "string" ? maybeError.payload.status : "";
      const approvalToast = "Your seller account is under admin approval. Please wait for activation.";

      if (status === 403 && responseStatus === "pending") {
        setToastMessage(approvalToast);
      } else if (error instanceof Error && error.message.includes("not active yet")) {
        setToastMessage(approvalToast);
      } else {
        setToastMessage(error instanceof Error ? error.message : "Unable to sign in right now.");
      }
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function handleBrokerLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!brokerLoginDraft.email.trim() || !brokerLoginDraft.password.trim()) {
      setToastMessage("Please enter your email and password.");
      return;
    }

    setIsBrokerLoggingIn(true);
    setToastMessage("Signing in...");

    try {
      const response = await postJson<{
        message: string;
        access_token: string;
        token_type: string;
        expires_at: string;
        user?: {
          name?: string;
          email?: string;
          status?: string;
        };
      }>("/auth/broker/login", {
        email: brokerLoginDraft.email,
        password: brokerLoginDraft.password,
        remember_me: brokerLoginDraft.rememberMe,
      });

      window.localStorage.setItem(BROKER_TOKEN_KEY, response.access_token);
      setBrokerToken(response.access_token);
      setBrokerSessionUser({
        name: response.user?.name,
        email: response.user?.email,
        status: response.user?.status,
      });
      navigate("/broker-dashboard", { replace: true });
      setToastMessage(
        response.message || `Welcome back${response.user?.name ? `, ${response.user.name}` : ""}.`,
      );
    } catch (error) {
      const maybeError = error as Error & { status?: number; payload?: Record<string, unknown> };
      const status = maybeError.status;
      const responseStatus = typeof maybeError.payload?.status === "string" ? maybeError.payload.status : "";
      const approvalToast = "Your broker account is under review. Please wait for activation.";

      if (status === 403 && responseStatus === "pending") {
        setToastMessage(approvalToast);
      } else if (error instanceof Error && error.message.includes("not active")) {
        setToastMessage(approvalToast);
      } else {
        setToastMessage(error instanceof Error ? error.message : "Unable to sign in right now.");
      }
    } finally {
      setIsBrokerLoggingIn(false);
    }
  }

  async function handleAdminLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!adminLoginDraft.email.trim() || !adminLoginDraft.password.trim()) {
      setToastMessage("Please enter your admin email and password.");
      return;
    }

    setIsAdminLoggingIn(true);
    setToastMessage("");

    try {
      const response = await postJson<{
        message: string;
        access_token: string;
        token_type: string;
        expires_at: string;
        user?: {
          name?: string;
          email?: string;
        };
      }>("/auth/admin/login", {
        email: adminLoginDraft.email,
        password: adminLoginDraft.password,
        remember_me: adminLoginDraft.rememberMe,
      });

      window.localStorage.setItem(ADMIN_TOKEN_KEY, response.access_token);
      setAdminToken(response.access_token);
      setAdminSessionUser({
        name: response.user?.name,
        email: response.user?.email,
        role: "super_admin",
        status: "active",
      });
      setToastMessage(response.message || "Admin login successful.");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unable to sign in right now.";
      setToastMessage(errorMessage);
    } finally {
      setIsAdminLoggingIn(false);
    }
  }

  async function handleForgotPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!forgotPasswordDraft.email.trim()) {
      setToastMessage("Please enter your email address.");
      return;
    }

    setIsSendingForgotPassword(true);
    setToastMessage("Preparing reset link...");
    const email = forgotPasswordDraft.email.trim();

    try {
      const response = await postJson<{ message?: string; reset_link?: string }>("/auth/seller/forgot-password", {
        email,
      });

      setForgotPasswordResetLink(response.reset_link ?? "");
      setToastMessage(
        response.message ?? "Reset link is ready below.",
      );
    } catch (error) {
      setToastMessage(
        error instanceof Error ? error.message : "Reset link is ready below.",
      );
    } finally {
      setIsSendingForgotPassword(false);
    }
  }

  async function handleSellerResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const email = resetPasswordDraft.email.trim();
    const token = resetPasswordDraft.token.trim();

    if (!email || !token) {
      setToastMessage("Reset link is missing email or token.");
      return;
    }

    if (!resetPasswordDraft.password.trim() || !resetPasswordDraft.confirmPassword.trim()) {
      setToastMessage("Please enter and confirm your new password.");
      return;
    }

    setIsResettingPassword(true);
    setToastMessage("Updating password...");

    try {
      const response = await postJson<{ message?: string }>("/auth/seller/reset-password", {
        email,
        token,
        password: resetPasswordDraft.password,
        password_confirmation: resetPasswordDraft.confirmPassword,
      });

      setToastMessage(response.message ?? "Password reset successfully.");
      navigate("/seller-login", {
        replace: true,
        state: {
          email,
          message: "Password updated successfully. Please sign in.",
        },
      });
    } catch (error) {
      setToastMessage(error instanceof Error ? error.message : "Unable to reset password right now.");
    } finally {
      setIsResettingPassword(false);
    }
  }

  function renderSellerPage() {
    return (
      <main className="shell seller-shell">
        <section className="seller-page">
          <form
            className="card form-card seller-form"
            onSubmit={handleSellerSubmit}
            onClick={() => {
              setIsPhoneCodeOpen(false);
              setIsCountryOpen(false);
            }}
          >
            <div className="section-heading">
              <div>
                <span className="eyebrow">Seller registration</span>
                <h2>Seller / showroom registration</h2>
              </div>
            </div>

            <div className="form-grid two-col">
              <label>
                <span className="field-label">
                  Full name <span className="required-mark">*</span>
                </span>
                <input
                  value={sellerDraft.fullName}
                  onChange={(event) =>
                    setSellerDraft({ ...sellerDraft, fullName: event.target.value })
                  }
                  onFocus={() => clearSellerFieldError("fullName")}
                  placeholder="Showroom owner name"
                />
                {sellerFieldErrors.fullName ? (
                  <span className="field-error">{sellerFieldErrors.fullName}</span>
                ) : null}
              </label>

              <label>
                <span className="field-label">
                  Email <span className="required-mark">*</span>
                </span>
                <input
                  type="email"
                  value={sellerDraft.email}
                  onChange={(event) =>
                    setSellerDraft({ ...sellerDraft, email: event.target.value })
                  }
                  onFocus={() => clearSellerFieldError("email")}
                  placeholder="owner@showroom.com"
                />
                {sellerFieldErrors.email ? (
                  <span className="field-error">{sellerFieldErrors.email}</span>
                ) : null}
              </label>

              <label className="full-width phone-field">
                <span className="field-label">
                  Phone number <span className="required-mark">*</span>
                </span>
                <div className="dial-code-row">
                  <div className="code-picker" onClick={(event) => event.stopPropagation()}>
                    <button
                      className="code-picker-trigger"
                      type="button"
                      onClick={() => setIsPhoneCodeOpen((current) => !current)}
                    >
                      <span className="code-picker-flag-badge" aria-hidden="true">
                        <img
                          src={flagIconUrl(selectedPhoneCode.flagCode)}
                          alt=""
                          className="code-picker-flag-image"
                        />
                      </span>
                      <span>{selectedPhoneCode.code}</span>
                      <span
                        className={`code-picker-caret ${isPhoneCodeOpen ? "open" : ""}`}
                        aria-hidden="true"
                      />
                    </button>

                    {isPhoneCodeOpen ? (
                      <div className="code-picker-menu">
                        {countryCodeOptions.map((option) => (
                          <button
                            key={`${option.country}-${option.code}`}
                            className={`code-picker-option ${
                              option.code === sellerDraft.countryCode ? "active" : ""
                            }`}
                            type="button"
                            onClick={() => {
                              setSellerDraft({ ...sellerDraft, countryCode: option.code });
                              setIsPhoneCodeOpen(false);
                            }}
                          >
                            <span className="code-picker-flag-badge" aria-hidden="true">
                              <img
                                src={flagIconUrl(option.flagCode)}
                                alt=""
                                className="code-picker-flag-image"
                              />
                            </span>
                            <span>
                              {option.country} ({option.code})
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <input
                    value={sellerDraft.phone}
                    onChange={(event) =>
                      setSellerDraft({ ...sellerDraft, phone: event.target.value })
                    }
                    onFocus={() => clearSellerFieldError("phone")}
                    placeholder="50 123 4567"
                  />
                </div>
                {sellerFieldErrors.phone ? (
                  <span className="field-error">{sellerFieldErrors.phone}</span>
                ) : null}
              </label>

              <label>
                <span className="field-label">
                  Dealership name <span className="required-mark">*</span>
                </span>
                <input
                  value={sellerDraft.dealershipName}
                  onChange={(event) =>
                    setSellerDraft({ ...sellerDraft, dealershipName: event.target.value })
                  }
                  onFocus={() => clearSellerFieldError("dealershipName")}
                  placeholder="Desert Motors"
                />
                {sellerFieldErrors.dealershipName ? (
                  <span className="field-error">{sellerFieldErrors.dealershipName}</span>
                ) : null}
              </label>

              <label>
                <span className="field-label">Business type</span>
                <select
                  value={sellerDraft.businessType}
                  onChange={(event) =>
                    setSellerDraft({ ...sellerDraft, businessType: event.target.value })
                  }
                >
                  <option value="Showroom">Showroom</option>
                  <option value="Dealer">Dealer</option>
                  <option value="Private Seller">Private Seller</option>
                </select>
              </label>

                <label className="full-width">
                  <span className="field-label">
                    Social media number <span className="required-mark">*</span>
                  </span>
                  <div className="social-contacts">
                    {socialContacts.map((contact, index) => (
                      <div key={`${contact.platform}-${index}`} className="social-row">
                        <select
                          value={contact.platform}
                          onChange={(event) =>
                            updateSocialContact(index, "platform", event.target.value)
                          }
                        >
                          {socialMediaOptions.map((platform) => (
                            <option key={platform} value={platform}>
                              {platform}
                            </option>
                          ))}
                        </select>
                        <input
                          value={contact.number}
                          onChange={(event) =>
                            updateSocialContact(index, "number", event.target.value)
                          }
                          placeholder="Social media number"
                        />
                        {socialContacts.length > 1 ? (
                          <button
                            className="button secondary social-remove"
                            type="button"
                            onClick={() => removeSocialContact(index)}
                            aria-label={`Remove social contact ${index + 1}`}
                          >
                            Remove
                          </button>
                        ) : null}
                      </div>
                    ))}

                    <button
                      className="button secondary social-add"
                      type="button"
                      onClick={addSocialContact}
                    >
                      Add more
                    </button>
                  </div>
                  {sellerFieldErrors.socialMedia ? (
                    <span className="field-error">{sellerFieldErrors.socialMedia}</span>
                  ) : null}
                </label>

              <label>
                <span className="field-label">Country</span>
                <div className="code-picker country-picker" onClick={(event) => event.stopPropagation()}>
                  <button
                    className="code-picker-trigger"
                    type="button"
                    onClick={() => setIsCountryOpen((current) => !current)}
                  >
                    <span className="code-picker-flag-badge" aria-hidden="true">
                      <img
                        src={flagIconUrl(selectedCountry.flagCode)}
                        alt=""
                        className="code-picker-flag-image"
                      />
                    </span>
                    <span className="code-picker-country-name">{selectedCountry.name}</span>
                    <span
                      className={`code-picker-caret ${isCountryOpen ? "open" : ""}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isCountryOpen ? (
                    <div className="code-picker-menu country-picker-menu">
                      {countryOptions.map((option) => (
                        <button
                          key={option.name}
                          className={`code-picker-option ${
                            option.name === sellerDraft.country ? "active" : ""
                          }`}
                          type="button"
                          onClick={() => {
                            const matchedCode = countryCodeOptions.find(
                              (entry) => entry.country === option.name,
                            );

                            setSellerDraft({
                              ...sellerDraft,
                              country: option.name,
                              countryCode: matchedCode?.code ?? sellerDraft.countryCode,
                            });
                            setIsCountryOpen(false);
                          }}
                        >
                          <span className="code-picker-flag-badge" aria-hidden="true">
                            <img
                              src={flagIconUrl(option.flagCode)}
                              alt=""
                              className="code-picker-flag-image"
                            />
                          </span>
                          <span className="code-picker-country-name">{option.name}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </label>

              <label className="full-width">
                <span className="field-label">
                  Address / Google Maps URL <span className="required-mark">*</span>
                </span>
                <div className="address-row">
                  <input
                    value={sellerDraft.address}
                    onChange={(event) =>
                      setSellerDraft({ ...sellerDraft, address: event.target.value })
                    }
                    onFocus={() => clearSellerFieldError("address")}
                    placeholder="Google Maps URL or full street address"
                  />
                  <button
                    className="button secondary address-button"
                    type="button"
                    onClick={useCurrentLocation}
                  >
                    Use current location
                  </button>
                </div>
                {sellerFieldErrors.address ? (
                  <span className="field-error">{sellerFieldErrors.address}</span>
                ) : null}
              </label>

              <label>
                <span className="field-label">
                  Password <span className="required-mark">*</span>
                </span>
                <input
                  type="password"
                  value={sellerDraft.password}
                  onChange={(event) =>
                    setSellerDraft({ ...sellerDraft, password: event.target.value })
                  }
                  onFocus={() => clearSellerFieldError("password")}
                  placeholder="Create a password"
                />
                {sellerFieldErrors.password ? (
                  <span className="field-error">{sellerFieldErrors.password}</span>
                ) : null}
              </label>

              <label>
                <span className="field-label">
                  Confirm password <span className="required-mark">*</span>
                </span>
                <input
                  type="password"
                  value={sellerDraft.confirmPassword}
                  onChange={(event) =>
                    setSellerDraft({
                      ...sellerDraft,
                      confirmPassword: event.target.value,
                    })
                  }
                  onFocus={() => clearSellerFieldError("confirmPassword")}
                  placeholder="Repeat password"
                />
                {sellerFieldErrors.confirmPassword ? (
                  <span className="field-error">{sellerFieldErrors.confirmPassword}</span>
                ) : null}
              </label>
            </div>

            <div className="cta-row">
              <button className="button primary" type="submit" disabled={isSendingOtp}>
                {isSendingOtp ? "Sending OTP..." : "Send OTP"}
              </button>
              <button
                className="button secondary"
                type="button"
                onClick={() => {
                  setSellerDraft(emptySellerDraft);
                  setSocialContacts([{ ...emptySocialContact }]);
                  setToastMessage("Seller form reset.");
                  setOtpInput("");
                  setDebugOtp("");
                  setOtpStatus("");
                  setOtpRequestId(null);
                  setIsOtpPanelOpen(false);
                  setOtpCountdown(0);
                  setSellerFieldErrors({});
                }}
              >
                Reset form
              </button>
            </div>
          </form>

          {isOtpPanelOpen ? (
            <div
              className="otp-overlay"
              role="presentation"
              onClick={() => setIsOtpPanelOpen(false)}
            >
              <section
                className="otp-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="otp-modal-title"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="otp-modal-top">
                  <div className="otp-panel-copy">
                    <span className="eyebrow">Email OTP</span>
                    <h3 id="otp-modal-title">Verify the seller email</h3>
                    <p>Enter the one-time code to continue.</p>
                  </div>

                  <button
                    className="otp-close"
                    type="button"
                    onClick={() => setIsOtpPanelOpen(false)}
                    aria-label="Close OTP modal"
                  >
                    ÃƒÆ’Ã‚â€”
                  </button>
                </div>

                <div className="otp-code-row">
                  {debugOtp ? <div className="otp-debug-badge">Dev OTP: {debugOtp}</div> : null}
                  {otpStatus ? <div className="otp-status">{otpStatus}</div> : null}
                  <p className="form-hint">
                    Sent to <strong>{sellerDraft.email || "your email"}</strong>
                    {otpCountdown > 0 ? ` - expires in ${otpCountdown}s` : " - expired"}
                  </p>
                </div>

                <div className="otp-input-row">
                  <label>
                    Enter OTP <span className="required-mark">*</span>
                    <input
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={otpInput}
                      onChange={(event) => setOtpInput(event.target.value)}
                      placeholder="6-digit code"
                    />
                  </label>

                  <div className="otp-actions">
                    <button
                      className="button primary"
                      type="button"
                      onClick={verifySellerOtp}
                      disabled={isVerifyingOtp || isCompletingRegistration}
                    >
                      {isVerifyingOtp || isCompletingRegistration ? "Verifying..." : "Verify OTP"}
                    </button>
                    <button
                      className="button secondary"
                      type="button"
                      onClick={resendSellerOtp}
                      disabled={
                        otpCountdown > 0 ||
                        isSendingOtp ||
                        isVerifyingOtp ||
                        isCompletingRegistration
                      }
                    >
                      {isSendingOtp ? "Sending..." : "Resend OTP"}
                    </button>
                  </div>
                </div>
              </section>
            </div>
          ) : null}
        </section>
      </main>
    );
  }

  function renderLoginPage() {
    return (
      <main className="login-shell px-4 py-6 text-slate-100">
        <section className="login-modal seller-auth-modal">
          <div className="login-top-row">
            <span className="eyebrow !px-2.5 !py-1 !text-[0.62rem] !tracking-[0.18em]">
              Seller login
            </span>
            <div className="flex items-center gap-2 text-[0.68rem] font-semibold">
              <button
                className="login-top-link"
                type="button"
                onClick={() => navigate("/admin-login")}
              >
                Admin
              </button>
              <button
                className="login-top-link"
                type="button"
                onClick={() => navigate("/seller-registration")}
              >
                Register
              </button>
            </div>
          </div>

          <div className="login-title-wrap">
            <h1>Seller login</h1>
            <p>Use your seller email and password.</p>
          </div>

          <form onSubmit={handleSellerLogin} className="grid form-grid gap-3">
            <label>
              <span className="login-mini-label">
                Email <span className="required-mark">*</span>
              </span>
              <input
                type="email"
                value={loginDraft.email}
                onChange={(event) =>
                  setLoginDraft((current) => ({ ...current, email: event.target.value }))
                }
                placeholder="seller@email.com"
              />
            </label>

            <label>
              <span className="login-mini-label">
                Password <span className="required-mark">*</span>
              </span>
              <input
                type="password"
                value={loginDraft.password}
                onChange={(event) =>
                  setLoginDraft((current) => ({ ...current, password: event.target.value }))
                }
                placeholder="Password"
              />
            </label>

            <div className="mt-0 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
              <label className="inline-flex items-center gap-2 text-[14px] font-medium text-[#c7d3e5]">
                <input
                  type="checkbox"
                  className="h-4 w-4 shrink-0 rounded border border-[#3c4f68] bg-[#0b1724] text-[#5fd0ff] accent-[#5fd0ff] focus:ring-0 focus:ring-offset-0"
                  checked={loginDraft.rememberMe}
                  onChange={(event) =>
                    setLoginDraft((current) => ({
                      ...current,
                      rememberMe: event.target.checked,
                    }))
                  }
                />
                <span>Remember me</span>
              </label>
              <button
                className="text-[14px] font-medium text-[#62cdf6] transition hover:text-white sm:ml-auto"
                type="button"
                onClick={() => {
                  setForgotPasswordDraft({ email: loginDraft.email.trim() });
                  setForgotPasswordResetLink("");
                  setIsForgotPasswordOpen(true);
                }}
              >
                Forgot Password?
              </button>
            </div>

            <button
              className="button primary login-actions"
              type="submit"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? "Signing in..." : "Login"}
            </button>
          </form>
        </section>

        {isForgotPasswordOpen ? (
          <div className="fixed inset-0 z-50 grid place-items-center bg-[rgba(3,8,16,0.74)] p-4 backdrop-blur-[10px]">
            <section
              className="seller-forgot-modal w-full max-w-[420px] rounded-[24px] border border-[#5ed7c8]/20 bg-[linear-gradient(180deg,rgba(12,20,35,0.98),rgba(9,14,26,0.98))] p-5 text-slate-100 shadow-[0_30px_80px_rgba(0,0,0,0.5)]"
              role="dialog"
              aria-modal="true"
              aria-labelledby="forgot-modal-title"
            >
              <div className="mb-3 flex items-start justify-between gap-4">
                <div className="grid gap-1">
                  <span className="rounded-full bg-[rgba(94,215,200,0.12)] px-3 py-1 text-[0.75rem] font-semibold uppercase tracking-[0.2em] text-[#5ed7c8]">
                    Reset access
                  </span>
                  <h2
                    id="forgot-modal-title"
                    className="text-[1.45rem] font-black leading-tight tracking-[-0.04em]"
                  >
                    Forgot your password?
                  </h2>
                </div>
                <button
                  className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-[1.4rem] leading-none text-slate-100 transition hover:bg-white/10"
                  type="button"
                  onClick={() => {
                    setIsForgotPasswordOpen(false);
                  }}
                  aria-label="Close forgot password modal"
                >
                  ÃƒÆ’Ã‚â€”
                </button>
              </div>

              <p className="mb-4 text-slate-400 leading-6">
                Enter your seller email and we will send a password reset link.
              </p>

              <form onSubmit={handleForgotPassword} className="grid gap-4">
                <label className="grid gap-1">
                  <span className="text-[0.9rem] font-semibold text-slate-300">
                    Email <span className="text-[#f7bb54]">*</span>
                  </span>
                  <input
                    type="email"
                    value={forgotPasswordDraft.email}
                    onChange={(event) => setForgotPasswordDraft({ email: event.target.value })}
                    placeholder="seller@email.com"
                    className="h-11 rounded-[10px] border border-white/10 bg-white/5 px-3 text-[0.9rem] text-slate-100 outline-none placeholder:text-slate-500 focus:border-[#5ed7c8]/40 focus:ring-2 focus:ring-[#5ed7c8]/10"
                  />
                </label>

                {forgotPasswordResetLink ? (
                  <div className="grid gap-3 rounded-[16px] border border-[#5ed7c8]/12 bg-[#5ed7c8]/8 p-3">
                    <span className="text-[0.9rem] font-bold text-slate-100">Reset link</span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                      <input
                        type="text"
                        value={forgotPasswordResetLink}
                        readOnly
                        className="h-11 min-w-0 rounded-[10px] border border-[#5ed7c8]/25 bg-slate-950/30 px-3 text-[0.82rem] text-slate-100 outline-none"
                      />
                      <button
                        className="h-11 whitespace-nowrap rounded-[10px] border border-white/10 bg-white/5 px-3 text-[0.8rem] font-semibold text-slate-100 transition hover:bg-white/10"
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(forgotPasswordResetLink);
                          setToastMessage("Reset link copied.");
                        }}
                      >
                        Copy
                      </button>
                    </div>
                    <small className="text-slate-400 leading-5">
                      Use this link in development until email delivery is configured.
                    </small>
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-3">
                  <button
                    className="h-11 rounded-[10px] bg-gradient-to-b from-[#ffd27e] to-[#f7bb54] px-4 text-[0.88rem] font-bold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                    type="submit"
                    disabled={isSendingForgotPassword}
                  >
                    {isSendingForgotPassword ? "Sending..." : "Send reset link"}
                  </button>
                  <button
                    className="h-11 rounded-[10px] border border-white/10 bg-white/5 px-4 text-[0.88rem] font-semibold text-slate-100 transition hover:bg-white/10"
                    type="button"
                    onClick={() => {
                      setIsForgotPasswordOpen(false);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          </div>
        ) : null}
      </main>
    );
  }

  function renderAdminLoginPage() {
    return (
      <main className="grid min-h-[calc(100vh-24px)] w-full place-items-center bg-[radial-gradient(circle_at_top,rgba(94,215,200,0.11),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(247,187,84,0.08),transparent_24%),linear-gradient(180deg,rgba(5,10,18,0.96),rgba(6,11,21,0.99))] px-4 py-6 text-slate-100">
        <section className="admin-login-modal seller-auth-modal grid w-full gap-2.5 rounded-[16px] border border-[rgba(94,215,200,0.16)] bg-[linear-gradient(180deg,rgba(12,20,35,0.98),rgba(8,13,24,0.98))] shadow-[0_24px_60px_rgba(0,0,0,0.45),0_0_0_1px_rgba(94,215,200,0.12)]">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[rgba(94,215,200,0.12)] px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#5ed7c8]">
              Super admin login
            </span>
            <div className="flex items-center gap-2 text-[0.7rem] font-semibold">
              <button
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5 text-slate-100 transition hover:bg-white/10"
                type="button"
                onClick={() => navigate("/seller-login")}
              >
                Seller
              </button>
              <button
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5 text-slate-100 transition hover:bg-white/10"
                type="button"
                onClick={() => navigate("/seller-registration")}
              >
                Register
              </button>
            </div>
          </div>

          <div className="admin-login-head">
            <div className="min-w-0">
              <h1 className="text-[1.05rem] font-black leading-none tracking-[-0.04em] text-white">
                Admin sign in
              </h1>
            </div>
          </div>

          <p className="max-w-[28ch] text-[0.72rem] leading-5 text-slate-400">
            Sign in to review sellers, approvals, and platform settings.
          </p>

          <form onSubmit={handleAdminLogin} className="grid gap-2.5">
            <label className="grid gap-1">
              <span className="text-[0.75rem] font-medium text-slate-300">
                Email <span className="text-[#f7bb54]">*</span>
              </span>
              <input
                type="email"
                value={adminLoginDraft.email}
                onChange={(event) =>
                  setAdminLoginDraft((current) => ({ ...current, email: event.target.value }))
                }
                placeholder="admin@email.com"
                className="h-10 rounded-xl border border-white/10 bg-white/5 px-3.5 text-[0.85rem] text-slate-100 outline-none placeholder:text-slate-500 focus:border-[#5ed7c8]/40 focus:ring-2 focus:ring-[#5ed7c8]/10"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-[0.75rem] font-medium text-slate-300">
                Password <span className="text-[#f7bb54]">*</span>
              </span>
              <input
                type="password"
                value={adminLoginDraft.password}
                onChange={(event) =>
                  setAdminLoginDraft((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
                placeholder="Password"
                className="h-10 rounded-xl border border-white/10 bg-white/5 px-3.5 text-[0.85rem] text-slate-100 outline-none placeholder:text-slate-500 focus:border-[#5ed7c8]/40 focus:ring-2 focus:ring-[#5ed7c8]/10"
              />
            </label>

            <label className="admin-login-remember">
              <input
                type="checkbox"
                checked={adminLoginDraft.rememberMe}
                onChange={(event) =>
                  setAdminLoginDraft((current) => ({
                    ...current,
                    rememberMe: event.target.checked,
                  }))
                }
                className="h-3.5 w-3.5 accent-[#5ed7c8]"
              />
              <span>Remember me</span>
            </label>

            <button
              className="h-10 rounded-xl bg-gradient-to-b from-[#ffd27e] to-[#f7bb54] text-[0.85rem] font-bold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isAdminLoggingIn}
            >
              {isAdminLoggingIn ? "Signing in..." : "Enter admin console"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  function renderResetPasswordPage() {
    return (
      <main className="min-h-[calc(100vh-24px)] w-full bg-[radial-gradient(circle_at_top,rgba(94,215,200,0.11),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(247,187,84,0.08),transparent_24%),linear-gradient(180deg,rgba(5,10,18,0.96),rgba(6,11,21,0.99))] px-4 py-6 text-slate-100">
        <section className="mx-auto grid w-full max-w-[380px] gap-5 rounded-[20px] border border-[rgba(94,215,200,0.16)] bg-[linear-gradient(180deg,rgba(12,20,35,0.98),rgba(8,13,24,0.98))] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.45),0_0_0_1px_rgba(94,215,200,0.12)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-[rgba(94,215,200,0.12)] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#5ed7c8]">
              Reset access
            </span>
            <button
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
              type="button"
              onClick={() => navigate("/seller-login")}
            >
              Back to login
            </button>
          </div>

          <div className="grid gap-2">
            <h1 className="text-[2rem] font-black leading-[0.95] tracking-[-0.05em] text-white sm:text-[2.35rem]">
              Set new password
            </h1>
            <p className="text-sm leading-6 text-slate-400">
              Choose a new password for your seller account.
            </p>
          </div>

          <form onSubmit={handleSellerResetPassword} className="grid gap-3">
            <label className="grid gap-1">
              <span className="text-sm font-medium text-slate-300">
                New password <span className="text-[#f7bb54]">*</span>
              </span>
              <input
                type="password"
                value={resetPasswordDraft.password}
                onChange={(event) =>
                  setResetPasswordDraft((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
                placeholder="New password"
                className="h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-[#5ed7c8]/40 focus:ring-2 focus:ring-[#5ed7c8]/10"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-sm font-medium text-slate-300">
                Confirm password <span className="text-[#f7bb54]">*</span>
              </span>
              <input
                type="password"
                value={resetPasswordDraft.confirmPassword}
                onChange={(event) =>
                  setResetPasswordDraft((current) => ({
                    ...current,
                    confirmPassword: event.target.value,
                  }))
                }
                placeholder="Confirm password"
                className="h-12 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-[#5ed7c8]/40 focus:ring-2 focus:ring-[#5ed7c8]/10"
              />
            </label>

            <button
              className="h-12 rounded-xl bg-gradient-to-b from-[#ffd27e] to-[#f7bb54] text-[0.95rem] font-bold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isResettingPassword}
            >
              {isResettingPassword ? "Updating..." : "Reset password"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  function renderAdminPage() {
    return (
      <AdminDashboardPage
        adminSessionUser={adminSessionUser}
        topbarTime={topbarTime}
        isLoadingDashboard={isLoadingDashboard}
        isSidebarExpanded={isSidebarExpanded}
        setIsSidebarExpanded={setIsSidebarExpanded}
        isMobileSidebarOpen={isMobileSidebarOpen}
        setIsMobileSidebarOpen={setIsMobileSidebarOpen}
        activeSidebarSection={activeSidebarSection}
        setActiveSidebarSection={setActiveSidebarSection}
        activeDashboardRange={activeDashboardRange}
        setActiveDashboardRange={setActiveDashboardRange}
        showProfileMenu={showProfileMenu}
        setShowProfileMenu={setShowProfileMenu}
        handleAdminLogout={handleAdminLogout}
        setToastMessage={setToastMessage}
      />
    );
  }

  void renderSellerPage;
  void renderLoginPage;
  void renderAdminLoginPage;

  return (
    <>
      {toastMessage ? (
        <div
          className="fixed right-4 top-4 z-[120] max-w-[min(92vw,360px)] rounded-[14px] border border-[#5ed7c8]/20 bg-[#08111d]/95 px-3.5 py-2.5 text-[0.8rem] leading-6 text-[#dffdf7] shadow-[0_18px_40px_rgba(0,0,0,0.38)]"
          role="status"
          aria-live="polite"
        >
          {toastMessage}
        </div>
      ) : null}

      <Routes>
        <Route path="/" element={<Navigate to="/seller-registration" replace />} />
        <Route
  path="/seller-registration"
  element={
    <SellerRegistrationPage
      pageState={{
        navigate,
        sellerDraft,
        setSellerDraft,
        sellerFieldErrors,
        clearSellerFieldError,
        isPhoneCodeOpen,
        setIsPhoneCodeOpen,
        isCountryOpen,
        setIsCountryOpen,
        selectedPhoneCode,
        selectedCountry,
        flagIconUrl,
        countryCodeOptions,
        countryOptions,
        socialContacts,
        socialMediaOptions,
        updateSocialContact,
        removeSocialContact,
        addSocialContact,
        useCurrentLocation,
        isSendingOtp,
        isOtpPanelOpen,
        setIsOtpPanelOpen,
        debugOtp,
        otpStatus,
        otpCountdown,
        otpInput,
        setOtpInput,
        verifySellerOtp,
        resendSellerOtp,
        isVerifyingOtp,
        isCompletingRegistration,
        setToastMessage,
        emptySellerDraft,
        emptySocialContact,
        setSocialContacts,
        setDebugOtp,
        setOtpStatus,
        setOtpRequestId,
        setOtpCountdown,
        setSellerFieldErrors,
        handleSellerSubmit,
      }}
    />
  }
/>
        <Route
  path="/seller-login"
  element={
    <SellerLoginPage
      pageState={{
        navigate,
        loginDraft,
        setLoginDraft,
        handleSellerLogin,
        isLoggingIn,
        isForgotPasswordOpen,
        setIsForgotPasswordOpen,
        forgotPasswordDraft,
        setForgotPasswordDraft,
        forgotPasswordResetLink,
        setForgotPasswordResetLink,
        isSendingForgotPassword,
        handleForgotPassword,
        setToastMessage,
      }}
    />
  }
/>
        <Route
          path="/broker-login"
          element={
            <BrokerLoginPage
              pageState={{
                navigate,
                brokerLoginDraft,
                setBrokerLoginDraft,
                handleBrokerLogin,
                isBrokerLoggingIn,
                setToastMessage,
              }}
            />
          }
        />
        <Route
          path="/seller-dashboard"
          element={
            sellerToken ? (
              <SellerDashboardPage
                apiToken={sellerToken}
                sellerSessionUser={sellerSessionUser}
                sellerDashboardData={sellerDashboardData}
                isLoadingDashboard={isSellerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleSellerLogout}
              />
            ) : (
              <Navigate to="/seller-login" replace />
            )
          }
        />
        <Route
          path="/broker-dashboard"
          element={
            brokerToken ? (
              <SellerDashboardPage
                apiToken={brokerToken}
                sellerSessionUser={brokerSessionUser}
                sellerDashboardData={brokerDashboardData}
                isLoadingDashboard={isBrokerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleBrokerLogout}
                portalLabel="Broker"
                routeBase="/broker-dashboard"
              />
            ) : (
              <Navigate to="/broker-login" replace />
            )
          }
        />
        <Route
  path="/seller-dashboard/listings"
  element={
    sellerToken ? (
              <SellerDashboardPage
                apiToken={sellerToken}
                sellerSessionUser={sellerSessionUser}
                sellerDashboardData={sellerDashboardData}
                isLoadingDashboard={isSellerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleSellerLogout}
                view="listing-analytics"
              />
            ) : (
              <Navigate to="/seller-login" replace />
            )
          }
  />
        <Route
          path="/broker-dashboard/listings"
          element={
            brokerToken ? (
              <SellerDashboardPage
                apiToken={brokerToken}
                sellerSessionUser={brokerSessionUser}
                sellerDashboardData={brokerDashboardData}
                isLoadingDashboard={isBrokerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleBrokerLogout}
                view="listing-analytics"
                portalLabel="Broker"
                routeBase="/broker-dashboard"
              />
            ) : (
              <Navigate to="/broker-login" replace />
            )
          }
        />
        <Route
          path="/seller/vehicles/:listingId"
          element={
            sellerToken ? (
              <SellerListingDetailsPage
                apiToken={sellerToken}
                sellerDashboardData={sellerDashboardData}
                sellerSessionUser={sellerSessionUser}
                handleSellerLogout={handleSellerLogout}
                onAddVehicle={() => navigate("/seller-dashboard/add-vehicle")}
              />
            ) : (
              <Navigate to="/seller-login" replace />
            )
          }
        />
        <Route
          path="/broker-dashboard/listings/:listingId"
          element={
            brokerToken ? (
              <SellerListingDetailsPage
                apiToken={brokerToken}
                sellerDashboardData={brokerDashboardData}
                sellerSessionUser={brokerSessionUser}
                handleSellerLogout={handleBrokerLogout}
                onAddVehicle={() => navigate("/broker-dashboard/add-vehicle")}
                routeBase="/broker-dashboard"
              />
            ) : (
              <Navigate to="/broker-login" replace />
            )
          }
        />
        <Route
          path="/seller-dashboard/listings/:listingId"
          element={
            sellerToken ? (
              <SellerListingDetailsPage
                apiToken={sellerToken}
                sellerDashboardData={sellerDashboardData}
                sellerSessionUser={sellerSessionUser}
                handleSellerLogout={handleSellerLogout}
                onAddVehicle={() => navigate("/seller-dashboard/add-vehicle")}
              />
            ) : (
              <Navigate to="/seller-login" replace />
            )
          }
        />
        <Route
          path="/broker-dashboard/listings/all"
          element={
            brokerToken ? (
              <SellerDashboardPage
                apiToken={brokerToken}
                sellerSessionUser={brokerSessionUser}
                sellerDashboardData={brokerDashboardData}
                isLoadingDashboard={isBrokerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleBrokerLogout}
                view="listings"
                portalLabel="Broker"
                routeBase="/broker-dashboard"
              />
            ) : (
              <Navigate to="/broker-login" replace />
            )
          }
        />
        <Route
          path="/broker-dashboard/listings/pending"
          element={
            brokerToken ? (
              <SellerDashboardPage
                apiToken={brokerToken}
                sellerSessionUser={brokerSessionUser}
                sellerDashboardData={brokerDashboardData}
                isLoadingDashboard={isBrokerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleBrokerLogout}
                view="pending-listings"
                portalLabel="Broker"
                routeBase="/broker-dashboard"
              />
            ) : (
              <Navigate to="/broker-login" replace />
            )
          }
        />
        <Route
          path="/seller-dashboard/listings/all"
          element={
            sellerToken ? (
              <SellerDashboardPage
                apiToken={sellerToken}
                sellerSessionUser={sellerSessionUser}
                sellerDashboardData={sellerDashboardData}
                isLoadingDashboard={isSellerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleSellerLogout}
                view="listings"
              />
            ) : (
              <Navigate to="/seller-login" replace />
            )
          }
        />
        <Route
          path="/seller-dashboard/listings/pending"
          element={
            sellerToken ? (
              <SellerDashboardPage
                apiToken={sellerToken}
                sellerSessionUser={sellerSessionUser}
                sellerDashboardData={sellerDashboardData}
                isLoadingDashboard={isSellerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleSellerLogout}
                view="pending-listings"
              />
            ) : (
              <Navigate to="/seller-login" replace />
            )
          }
        />
        <Route
          path="/seller-dashboard/leads"
          element={
            sellerToken ? (
              <SellerDashboardPage
                apiToken={sellerToken}
                sellerSessionUser={sellerSessionUser}
                sellerDashboardData={sellerDashboardData}
                isLoadingDashboard={isSellerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleSellerLogout}
                view="leads"
              />
            ) : (
              <Navigate to="/seller-login" replace />
            )
          }
        />
        <Route
          path="/broker-dashboard/leads"
          element={
            brokerToken ? (
              <SellerDashboardPage
                apiToken={brokerToken}
                sellerSessionUser={brokerSessionUser}
                sellerDashboardData={brokerDashboardData}
                isLoadingDashboard={isBrokerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleBrokerLogout}
                view="leads"
                portalLabel="Broker"
                routeBase="/broker-dashboard"
              />
            ) : (
              <Navigate to="/broker-login" replace />
            )
          }
        />
        <Route
          path="/seller-dashboard/add-vehicle"
          element={
            sellerToken ? (
              <SellerDashboardPage
                apiToken={sellerToken}
                sellerSessionUser={sellerSessionUser}
                sellerDashboardData={sellerDashboardData}
                isLoadingDashboard={isSellerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleSellerLogout}
                view="add-vehicle"
              />
            ) : (
              <Navigate to="/seller-login" replace />
            )
          }
        />
        <Route
          path="/broker-dashboard/add-vehicle"
          element={
            brokerToken ? (
              <SellerDashboardPage
                apiToken={brokerToken}
                sellerSessionUser={brokerSessionUser}
                sellerDashboardData={brokerDashboardData}
                isLoadingDashboard={isBrokerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleBrokerLogout}
                view="add-vehicle"
                portalLabel="Broker"
                routeBase="/broker-dashboard"
              />
            ) : (
              <Navigate to="/broker-login" replace />
            )
          }
        />
        <Route
          path="/seller-dashboard/profile"
          element={
            sellerToken ? (
              <SellerDashboardPage
                apiToken={sellerToken}
                sellerSessionUser={sellerSessionUser}
                sellerDashboardData={sellerDashboardData}
                isLoadingDashboard={isSellerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleSellerLogout}
                view="profile"
              />
            ) : (
              <Navigate to="/seller-login" replace />
            )
          }
        />
        <Route
          path="/broker-dashboard/profile"
          element={
            brokerToken ? (
              <SellerDashboardPage
                apiToken={brokerToken}
                sellerSessionUser={brokerSessionUser}
                sellerDashboardData={brokerDashboardData}
                isLoadingDashboard={isBrokerDashboardLoading}
                isUpdatingProfile={isUpdatingSellerProfile}
                isUpdatingProfileMedia={isUpdatingSellerProfileMedia}
                handleSellerProfileUpdate={handleSellerProfileUpdate}
                handleSellerProfileMediaUpdate={handleSellerProfileMediaUpdate}
                handleSellerLogout={handleBrokerLogout}
                view="profile"
                portalLabel="Broker"
                routeBase="/broker-dashboard"
              />
            ) : (
              <Navigate to="/broker-login" replace />
            )
          }
        />
        <Route path="/seller-reset-password" element={renderResetPasswordPage()} />
        <Route
  path="/admin-login"
  element={
    <AdminLoginPage
      pageState={{
        navigate,
        adminLoginDraft,
        setAdminLoginDraft,
        handleAdminLogin,
        isAdminLoggingIn,
      }}
    />
  }
/>
        <Route path="/admin-dashboard" element={renderAdminPage()} />
        <Route path="*" element={<Navigate to="/seller-registration" replace />} />
      </Routes>
    </>
  );
}









