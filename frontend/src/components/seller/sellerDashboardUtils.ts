import type { BadgeTone } from "./sellerDashboardTypes";

export function formatCurrency(value?: number | string, currency = "AED") {
  const numericValue = typeof value === "string" ? Number(value) : value;

  if (!Number.isFinite(numericValue ?? NaN)) {
    return currency;
  }

  return `${currency} ${new Intl.NumberFormat("en-AE", {
    maximumFractionDigits: 0,
  }).format(numericValue ?? 0)}`;
}

export function formatNumber(value?: number | string) {
  const numericValue = typeof value === "string" ? Number(value) : value;

  if (!Number.isFinite(numericValue ?? NaN)) {
    return "0";
  }

  return new Intl.NumberFormat("en-AE", {
    maximumFractionDigits: 0,
  }).format(numericValue ?? 0);
}

export function formatDateShort(value?: string) {
  if (!value) {
    return "Recently";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return date.toLocaleDateString("en-AE", {
    month: "short",
    day: "numeric",
  });
}

export function getVehicleStatusTone(status?: string): BadgeTone {
  const normalized = (status ?? "").toLowerCase();

  if (normalized === "published" || normalized === "active") {
    return "green";
  }

  if (normalized === "pending_review" || normalized === "pending approval") {
    return "yellow";
  }

  if (normalized === "sold") {
    return "blue";
  }

  if (normalized === "rejected") {
    return "red";
  }

  return "slate";
}

export function formatVehicleStatusLabel(status?: string) {
  const normalized = (status ?? "").toLowerCase();

  if (normalized === "published" || normalized === "active") {
    return "Active";
  }

  if (normalized === "pending_review" || normalized === "pending approval") {
    return "Pending Review";
  }

  if (normalized === "sold") {
    return "Sold";
  }

  if (normalized === "rejected") {
    return "Rejected";
  }

  if (normalized === "draft") {
    return "Draft";
  }

  return status?.trim() ? status : "Unknown";
}

export function formatVehicleName(vehicle?: { title?: string; make?: string; model?: string; year?: number }) {
  if (!vehicle) {
    return "Vehicle";
  }

  if (vehicle.title?.trim()) {
    return vehicle.title.trim();
  }

  const parts = [vehicle.make, vehicle.model, vehicle.year].filter(Boolean);
  return parts.length ? parts.join(" ") : "Vehicle";
}

