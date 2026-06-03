-- AutoPas: Database Functions & Views
-- Migration 003: Functions

-- ─────────────────────────────────────────
-- AUTO-CREATE PROFILE ON SIGNUP
-- ─────────────────────────────────────────

create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'vehicle_owner')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ─────────────────────────────────────────
-- VEHICLE SEARCH (VIN or plate, fuzzy)
-- ─────────────────────────────────────────

create or replace function search_vehicles(query text)
returns table (
  id              uuid,
  vin             text,
  license_plate   text,
  make            text,
  model           text,
  year            integer,
  current_mileage integer,
  qr_code         text,
  match_score     real
) language sql stable security definer as $$
  select
    id, vin, license_plate, make, model, year, current_mileage, qr_code,
    greatest(
      similarity(coalesce(vin, ''), upper(query)),
      similarity(coalesce(license_plate, ''), upper(query))
    ) as match_score
  from vehicles
  where
    vin ilike '%' || query || '%'
    or license_plate ilike '%' || query || '%'
    or similarity(coalesce(vin, ''), upper(query)) > 0.2
    or similarity(coalesce(license_plate, ''), upper(query)) > 0.2
  order by match_score desc
  limit 10;
$$;

-- ─────────────────────────────────────────
-- GET VEHICLE TIMELINE (public-safe)
-- Returns service records, hiding cost and workshop details
-- for competing workshops
-- ─────────────────────────────────────────

create or replace function get_vehicle_timeline(
  p_vehicle_id   uuid,
  p_viewer_role  text default 'public'
)
returns table (
  id            uuid,
  service_type  service_type,
  title         text,
  description   text,
  mileage       integer,
  serviced_at   timestamptz,
  workshop_name text,
  workshop_city text,
  parts_count   integer,
  media_count   bigint
) language sql stable security definer as $$
  select
    sr.id,
    sr.service_type,
    sr.title,
    case
      when p_viewer_role = 'public' and sr.visibility != 'public' then null
      else sr.description
    end,
    sr.mileage,
    sr.serviced_at,
    w.name as workshop_name,
    w.address_city as workshop_city,
    jsonb_array_length(sr.parts_replaced) as parts_count,
    count(sm.id) as media_count
  from service_records sr
  join workshops w on w.id = sr.workshop_id
  left join service_media sm on sm.service_record_id = sr.id
  where sr.vehicle_id = p_vehicle_id
    and (
      p_viewer_role != 'public'
      or sr.visibility = 'public'
    )
  group by sr.id, sr.service_type, sr.title, sr.description,
           sr.mileage, sr.serviced_at, w.name, w.address_city,
           sr.parts_replaced, sr.visibility
  order by sr.serviced_at desc;
$$;

-- ─────────────────────────────────────────
-- WORKSHOP STATS
-- ─────────────────────────────────────────

create or replace function get_workshop_stats(p_workshop_id uuid)
returns json language plpgsql stable security definer as $$
declare
  result json;
begin
  select json_build_object(
    'total_vehicles',       (select count(distinct vehicle_id) from service_records where workshop_id = p_workshop_id),
    'total_records',        (select count(*) from service_records where workshop_id = p_workshop_id),
    'records_this_month',   (select count(*) from service_records where workshop_id = p_workshop_id and serviced_at >= date_trunc('month', now())),
    'pending_bookings',     (select count(*) from bookings where workshop_id = p_workshop_id and status = 'pending'),
    'confirmed_bookings',   (select count(*) from bookings where workshop_id = p_workshop_id and status = 'confirmed'),
    'team_size',            (select count(*) from workshop_members where workshop_id = p_workshop_id)
  ) into result;
  return result;
end;
$$;

-- ─────────────────────────────────────────
-- LOG QR SCAN
-- ─────────────────────────────────────────

create or replace function log_qr_scan(
  p_qr_code    text,
  p_ip         inet default null,
  p_user_agent text default null
) returns uuid language plpgsql security definer as $$
declare
  v_vehicle_id uuid;
  v_scan_id    uuid;
begin
  select id into v_vehicle_id from vehicles where qr_code = p_qr_code;
  if v_vehicle_id is null then
    return null;
  end if;

  insert into qr_scans (vehicle_id, scanned_by, ip_address, user_agent)
  values (v_vehicle_id, auth.uid(), p_ip, p_user_agent)
  returning id into v_scan_id;

  return v_scan_id;
end;
$$;
