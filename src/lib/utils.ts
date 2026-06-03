import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";
import { sk } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, fmt = "d. M. yyyy") {
  return format(new Date(date), fmt, { locale: sk });
}

export function formatRelative(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: sk });
}

export function formatMileage(mileage: number) {
  return `${mileage.toLocaleString("sk-SK")} km`;
}

export function formatCurrency(amount: number, currency = "EUR") {
  return new Intl.NumberFormat("sk-SK", {
    style: "currency",
    currency,
  }).format(amount);
}

export function getInitials(name: string | null | undefined) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getVehicleLabel(vehicle: { make: string; model: string; year: number }) {
  return `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
}

export const SERVICE_TYPE_LABELS: Record<string, string> = {
  oil_change: "Výmena oleja",
  tire_change: "Prezutie / pneumatiky",
  brake_service: "Brzdy",
  engine_repair: "Oprava motora",
  transmission: "Prevodovka",
  electrical: "Elektrika",
  bodywork: "Karosárske práce",
  inspection: "Technická kontrola",
  ac_service: "Klimatizácia",
  suspension: "Podvozok",
  exhaust: "Výfuk",
  diagnostic: "Diagnostika",
  other: "Iné",
};

export const FUEL_TYPE_LABELS: Record<string, string> = {
  petrol: "Benzín",
  diesel: "Diesel",
  hybrid: "Hybrid",
  electric: "Elektro",
  lpg: "LPG",
  cng: "CNG",
};
