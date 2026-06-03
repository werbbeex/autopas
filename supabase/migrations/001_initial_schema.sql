-- AutoPas: GaragePassport Platform
-- Migration 001: Initial Schema

-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- for fast text search on VIN/plate

-- ─────────────────────────────────────────
-- ENUMS
-- ─────────────────────────────────────────

create type user_role as enum ('admin', 'workshop_owner', 'workshop_mechanic', 'vehicle_owner');

create type service_type as enum (
  'oil_change',
  'tire_change',
  'brake_service',
  'engine_repair',
  'transmission',
  'electrical',
  'bodywork',
  'inspection',
  'ac_service',
  'suspension',
  'exhaust',
  'diagnostic',
  'other'
);

create type booking_status as enum ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled');

create type visibility_level as enum ('public', 'owner_only', 'workshop_only');

-- ─────────────────────────────────────────
-- PROFILES (extends auth.users)
-- ─────────────────────────────────────────

create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text not null,
  full_name    text,
  phone        text,
  avatar_url   text,
  role         user_role not null default 'vehicle_owner',
  locale       text not null default 'sk',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ─────────────────────────────────────────
-- WORKSHOPS
-- ─────────────────────────────────────────

create table workshops (
  id              uuid primary key default uuid_generate_v4(),
  name            text not null,
  slug            text not null unique,
  description     text,
  address_street  text,
  address_city    text not null,
  address_zip     text,
  address_country text not null default 'SK',
  phone           text,
  email           text,
  website         text,
  logo_url        text,
  is_verified     boolean not null default false,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table workshop_members (
  id           uuid primary key default uuid_generate_v4(),
  workshop_id  uuid not null references workshops(id) on delete cascade,
  user_id      uuid not null references profiles(id) on delete cascade,
  role         user_role not null default 'workshop_mechanic',
  invited_by   uuid references profiles(id),
  joined_at    timestamptz not null default now(),
  unique(workshop_id, user_id)
);

create index idx_workshop_members_user on workshop_members(user_id);
create index idx_workshop_members_workshop on workshop_members(workshop_id);

-- ─────────────────────────────────────────
-- VEHICLES
-- ─────────────────────────────────────────

create table vehicles (
  id              uuid primary key default uuid_generate_v4(),
  -- Identity
  vin             text unique,
  license_plate   text,
  qr_code         text not null unique default uuid_generate_v4()::text,
  -- Specs
  make            text not null,
  model           text not null,
  year            integer not null,
  engine          text,
  fuel_type       text,
  transmission    text,
  color           text,
  -- Current state
  current_mileage integer,
  -- Ownership (nullable - owner can be anonymous)
  owner_id        uuid references profiles(id) on delete set null,
  -- Privacy
  history_visibility visibility_level not null default 'public',
  owner_visibility   visibility_level not null default 'owner_only',
  -- Meta
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- Ensure at least one identifier exists
  constraint vehicle_has_identifier check (vin is not null or license_plate is not null)
);

create index idx_vehicles_vin on vehicles(vin);
create index idx_vehicles_plate on vehicles(license_plate);
create index idx_vehicles_qr on vehicles(qr_code);
create index idx_vehicles_owner on vehicles(owner_id);

-- Full text search on VIN and plate
create index idx_vehicles_vin_trgm on vehicles using gin(vin gin_trgm_ops);
create index idx_vehicles_plate_trgm on vehicles using gin(license_plate gin_trgm_ops);

-- ─────────────────────────────────────────
-- SERVICE RECORDS
-- ─────────────────────────────────────────

create table service_records (
  id              uuid primary key default uuid_generate_v4(),
  vehicle_id      uuid not null references vehicles(id) on delete cascade,
  workshop_id     uuid not null references workshops(id) on delete restrict,
  created_by      uuid not null references profiles(id) on delete restrict,
  -- Service info
  service_type    service_type not null default 'other',
  title           text not null,
  description     text,
  mileage         integer not null,
  -- Work performed
  parts_replaced  jsonb default '[]',   -- [{name, part_number, quantity, cost}]
  labour_items    jsonb default '[]',   -- [{description, hours, cost}]
  -- Financial (hidden from other workshops)
  total_cost      numeric(10,2),
  currency        text default 'EUR',
  -- Visibility
  visibility      visibility_level not null default 'public',
  -- Dates
  serviced_at     timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_service_records_vehicle on service_records(vehicle_id);
create index idx_service_records_workshop on service_records(workshop_id);
create index idx_service_records_serviced_at on service_records(serviced_at desc);

-- ─────────────────────────────────────────
-- SERVICE MEDIA (photos, documents)
-- ─────────────────────────────────────────

create type media_type as enum ('photo_before', 'photo_after', 'document', 'invoice');

create table service_media (
  id                uuid primary key default uuid_generate_v4(),
  service_record_id uuid not null references service_records(id) on delete cascade,
  uploaded_by       uuid not null references profiles(id) on delete restrict,
  media_type        media_type not null,
  storage_path      text not null,
  file_name         text not null,
  file_size         integer,
  mime_type         text,
  caption           text,
  created_at        timestamptz not null default now()
);

create index idx_service_media_record on service_media(service_record_id);

-- ─────────────────────────────────────────
-- BOOKINGS
-- ─────────────────────────────────────────

create table bookings (
  id              uuid primary key default uuid_generate_v4(),
  workshop_id     uuid not null references workshops(id) on delete cascade,
  vehicle_id      uuid references vehicles(id) on delete set null,
  requester_id    uuid references profiles(id) on delete set null,
  -- If no account, store contact info
  contact_name    text,
  contact_phone   text,
  contact_email   text,
  -- Booking details
  service_type    service_type not null default 'other',
  description     text,
  requested_at    timestamptz not null,
  estimated_duration_minutes integer default 60,
  -- Status
  status          booking_status not null default 'pending',
  confirmed_at    timestamptz,
  confirmed_by    uuid references profiles(id),
  notes           text,
  -- Meta
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_bookings_workshop on bookings(workshop_id);
create index idx_bookings_vehicle on bookings(vehicle_id);
create index idx_bookings_requested_at on bookings(requested_at);
create index idx_bookings_status on bookings(status);

-- ─────────────────────────────────────────
-- VEHICLE ACCESS GRANTS
-- Owners can grant specific access to people
-- ─────────────────────────────────────────

create table vehicle_access_grants (
  id          uuid primary key default uuid_generate_v4(),
  vehicle_id  uuid not null references vehicles(id) on delete cascade,
  granted_to  uuid references profiles(id) on delete cascade,
  granted_by  uuid not null references profiles(id) on delete cascade,
  access_level visibility_level not null default 'owner_only',
  expires_at  timestamptz,
  created_at  timestamptz not null default now(),
  unique(vehicle_id, granted_to)
);

-- ─────────────────────────────────────────
-- QR SCAN AUDIT LOG
-- ─────────────────────────────────────────

create table qr_scans (
  id          uuid primary key default uuid_generate_v4(),
  vehicle_id  uuid not null references vehicles(id) on delete cascade,
  scanned_by  uuid references profiles(id) on delete set null,
  ip_address  inet,
  user_agent  text,
  scanned_at  timestamptz not null default now()
);

create index idx_qr_scans_vehicle on qr_scans(vehicle_id);

-- ─────────────────────────────────────────
-- UPDATED_AT TRIGGER
-- ─────────────────────────────────────────

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at before update on profiles
  for each row execute function update_updated_at();
create trigger trg_workshops_updated_at before update on workshops
  for each row execute function update_updated_at();
create trigger trg_vehicles_updated_at before update on vehicles
  for each row execute function update_updated_at();
create trigger trg_service_records_updated_at before update on service_records
  for each row execute function update_updated_at();
create trigger trg_bookings_updated_at before update on bookings
  for each row execute function update_updated_at();
