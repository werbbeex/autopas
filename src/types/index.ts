export type UserRole = "admin" | "workshop_owner" | "workshop_mechanic" | "vehicle_owner";

export type ServiceType =
  | "oil_change"
  | "tire_change"
  | "brake_service"
  | "engine_repair"
  | "transmission"
  | "electrical"
  | "bodywork"
  | "inspection"
  | "ac_service"
  | "suspension"
  | "exhaust"
  | "diagnostic"
  | "other";

export type BookingStatus = "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";
export type VisibilityLevel = "public" | "owner_only" | "workshop_only";
export type MediaType = "photo_before" | "photo_after" | "document" | "invoice";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  locale: string;
  created_at: string;
  updated_at: string;
}

export interface Workshop {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  address_street: string | null;
  address_city: string;
  address_zip: string | null;
  address_country: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  logo_url: string | null;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkshopMember {
  id: string;
  workshop_id: string;
  user_id: string;
  role: UserRole;
  joined_at: string;
  profile?: Profile;
  workshop?: Workshop;
}

export interface Vehicle {
  id: string;
  vin: string | null;
  license_plate: string | null;
  qr_code: string;
  make: string;
  model: string;
  year: number;
  engine: string | null;
  fuel_type: string | null;
  transmission: string | null;
  color: string | null;
  current_mileage: number | null;
  owner_id: string | null;
  history_visibility: VisibilityLevel;
  owner_visibility: VisibilityLevel;
  created_at: string;
  updated_at: string;
}

export interface PartItem {
  name: string;
  part_number?: string;
  quantity: number;
  cost?: number;
}

export interface LabourItem {
  description: string;
  hours?: number;
  cost?: number;
}

export interface ServiceRecord {
  id: string;
  vehicle_id: string;
  workshop_id: string;
  created_by: string;
  service_type: ServiceType;
  title: string;
  description: string | null;
  mileage: number;
  parts_replaced: PartItem[];
  labour_items: LabourItem[];
  total_cost: number | null;
  currency: string;
  visibility: VisibilityLevel;
  serviced_at: string;
  created_at: string;
  updated_at: string;
  workshop?: Workshop;
  media?: ServiceMedia[];
}

export interface ServiceMedia {
  id: string;
  service_record_id: string;
  uploaded_by: string;
  media_type: MediaType;
  storage_path: string;
  file_name: string;
  file_size: number | null;
  mime_type: string | null;
  caption: string | null;
  created_at: string;
}

export interface Booking {
  id: string;
  workshop_id: string;
  vehicle_id: string | null;
  requester_id: string | null;
  contact_name: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  service_type: ServiceType;
  description: string | null;
  requested_at: string;
  estimated_duration_minutes: number;
  status: BookingStatus;
  confirmed_at: string | null;
  confirmed_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  workshop?: Workshop;
  vehicle?: Vehicle;
}

export interface VehicleTimelineEntry {
  id: string;
  service_type: ServiceType;
  title: string;
  description: string | null;
  mileage: number;
  serviced_at: string;
  workshop_name: string;
  workshop_city: string;
  parts_count: number;
  media_count: number;
}

export interface WorkshopStats {
  total_vehicles: number;
  total_records: number;
  records_this_month: number;
  pending_bookings: number;
  confirmed_bookings: number;
  team_size: number;
}

export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile };
      workshops: { Row: Workshop };
      workshop_members: { Row: WorkshopMember };
      vehicles: { Row: Vehicle };
      service_records: { Row: ServiceRecord };
      service_media: { Row: ServiceMedia };
      bookings: { Row: Booking };
    };
  };
};
