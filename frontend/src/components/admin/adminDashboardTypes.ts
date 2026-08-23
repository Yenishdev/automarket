import type { Dispatch, SetStateAction } from "react";

export type AdminSessionUser = {
  name?: string;
  email?: string;
  role?: string;
  status?: string;
} | null;

export type DashboardRange = "day" | "week" | "month" | "quarterly" | "yearly";

export type DashboardDetail = {
  title: string;
  value: string;
  delta: string;
  lines: readonly string[];
};

export type AdminDashboardPageProps = {
  adminSessionUser: AdminSessionUser;
  topbarTime: Date;
  isLoadingDashboard: boolean;
  isSidebarExpanded: boolean;
  setIsSidebarExpanded: Dispatch<SetStateAction<boolean>>;
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: Dispatch<SetStateAction<boolean>>;
  activeSidebarSection: string;
  setActiveSidebarSection: Dispatch<SetStateAction<string>>;
  activeDashboardRange: DashboardRange;
  setActiveDashboardRange: Dispatch<SetStateAction<DashboardRange>>;
  showProfileMenu: boolean;
  setShowProfileMenu: Dispatch<SetStateAction<boolean>>;
  handleAdminLogout: () => Promise<void>;
  setToastMessage: Dispatch<SetStateAction<string>>;
};
