import { z } from "zod";

export const vehicleSchema = z.object({
  vin: z.string().length(17, "VIN musí mať presne 17 znakov").optional().or(z.literal("")),
  license_plate: z.string().min(1, "ŠPZ je povinná").max(20).optional().or(z.literal("")),
  make: z.string().min(1, "Značka je povinná").max(100),
  model: z.string().min(1, "Model je povinný").max(100),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  engine: z.string().max(100).optional(),
  fuel_type: z.enum(["petrol", "diesel", "hybrid", "electric", "lpg", "cng"]).optional(),
  transmission: z.enum(["manual", "automatic", "cvt"]).optional(),
  color: z.string().max(50).optional(),
  current_mileage: z.number().int().min(0).optional(),
}).refine((d) => d.vin || d.license_plate, {
  message: "VIN alebo ŠPZ je povinná",
  path: ["vin"],
});

export const serviceRecordSchema = z.object({
  vehicle_id: z.string().uuid(),
  workshop_id: z.string().uuid(),
  service_type: z.enum([
    "oil_change", "tire_change", "brake_service", "engine_repair",
    "transmission", "electrical", "bodywork", "inspection",
    "ac_service", "suspension", "exhaust", "diagnostic", "other",
  ]),
  title: z.string().min(1, "Názov je povinný").max(200),
  description: z.string().max(5000).optional(),
  mileage: z.number().int().min(0, "Stav tachometra je povinný"),
  parts_replaced: z.array(z.object({
    name: z.string().min(1),
    part_number: z.string().optional(),
    quantity: z.number().int().min(1),
    cost: z.number().min(0).optional(),
  })).default([]),
  labour_items: z.array(z.object({
    description: z.string().min(1),
    hours: z.number().min(0).optional(),
    cost: z.number().min(0).optional(),
  })).default([]),
  total_cost: z.number().min(0).optional(),
  visibility: z.enum(["public", "owner_only", "workshop_only"]).default("public"),
  serviced_at: z.string().datetime(),
});

export const bookingSchema = z.object({
  workshop_id: z.string().uuid(),
  vehicle_id: z.string().uuid().optional(),
  service_type: z.enum([
    "oil_change", "tire_change", "brake_service", "engine_repair",
    "transmission", "electrical", "bodywork", "inspection",
    "ac_service", "suspension", "exhaust", "diagnostic", "other",
  ]),
  description: z.string().max(1000).optional(),
  requested_at: z.string().datetime(),
  contact_name: z.string().min(1, "Meno je povinné").max(100),
  contact_phone: z.string().min(9, "Telefón je povinný").max(20),
  contact_email: z.string().email("Neplatný e-mail").optional().or(z.literal("")),
});

export const workshopSchema = z.object({
  name: z.string().min(1, "Názov dielne je povinný").max(200),
  description: z.string().max(1000).optional(),
  address_street: z.string().max(200).optional(),
  address_city: z.string().min(1, "Mesto je povinné").max(100),
  address_zip: z.string().max(20).optional(),
  address_country: z.string().length(2).default("SK"),
  phone: z.string().max(20).optional(),
  email: z.string().email().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
});

export type VehicleInput = z.infer<typeof vehicleSchema>;
export type ServiceRecordInput = z.infer<typeof serviceRecordSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type WorkshopInput = z.infer<typeof workshopSchema>;
