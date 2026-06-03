-- AutoPas: Row Level Security Policies
-- Migration 002: RLS

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table workshops enable row level security;
alter table workshop_members enable row level security;
alter table vehicles enable row level security;
alter table service_records enable row level security;
alter table service_media enable row level security;
alter table bookings enable row level security;
alter table vehicle_access_grants enable row level security;
alter table qr_scans enable row level security;

-- ─────────────────────────────────────────
-- HELPER FUNCTIONS
-- ─────────────────────────────────────────

create or replace function auth_user_id() returns uuid
  language sql stable as $$ select auth.uid() $$;

create or replace function auth_user_role() returns user_role
  language sql stable as $$
    select role from profiles where id = auth.uid()
  $$;

create or replace function is_admin() returns boolean
  language sql stable as $$
    select exists(select 1 from profiles where id = auth.uid() and role = 'admin')
  $$;

create or replace function is_workshop_member(p_workshop_id uuid) returns boolean
  language sql stable as $$
    select exists(
      select 1 from workshop_members
      where workshop_id = p_workshop_id and user_id = auth.uid()
    )
  $$;

create or replace function is_workshop_owner(p_workshop_id uuid) returns boolean
  language sql stable as $$
    select exists(
      select 1 from workshop_members
      where workshop_id = p_workshop_id
        and user_id = auth.uid()
        and role = 'workshop_owner'
    )
  $$;

-- ─────────────────────────────────────────
-- PROFILES
-- ─────────────────────────────────────────

create policy "profiles_select_own" on profiles
  for select using (id = auth.uid() or is_admin());

create policy "profiles_update_own" on profiles
  for update using (id = auth.uid());

create policy "profiles_insert_own" on profiles
  for insert with check (id = auth.uid());

-- ─────────────────────────────────────────
-- WORKSHOPS
-- ─────────────────────────────────────────

-- Anyone can read active workshops (for search/booking)
create policy "workshops_select_public" on workshops
  for select using (is_active = true or is_admin() or is_workshop_member(id));

create policy "workshops_insert_admin" on workshops
  for insert with check (is_admin());

create policy "workshops_update_owner" on workshops
  for update using (is_admin() or is_workshop_owner(id));

-- ─────────────────────────────────────────
-- WORKSHOP MEMBERS
-- ─────────────────────────────────────────

create policy "workshop_members_select" on workshop_members
  for select using (
    user_id = auth.uid()
    or is_admin()
    or is_workshop_owner(workshop_id)
  );

create policy "workshop_members_insert" on workshop_members
  for insert with check (is_admin() or is_workshop_owner(workshop_id));

create policy "workshop_members_delete" on workshop_members
  for delete using (is_admin() or is_workshop_owner(workshop_id));

-- ─────────────────────────────────────────
-- VEHICLES
-- ─────────────────────────────────────────

-- Public can see vehicles where history_visibility = 'public'
-- Owner can always see their own vehicles
-- Admin sees all
create policy "vehicles_select" on vehicles
  for select using (
    history_visibility = 'public'
    or owner_id = auth.uid()
    or is_admin()
    or exists(
      select 1 from vehicle_access_grants
      where vehicle_id = id and granted_to = auth.uid()
    )
  );

-- Any authenticated workshop mechanic can create a vehicle (first visit)
create policy "vehicles_insert_workshop" on vehicles
  for insert with check (
    is_admin()
    or exists(select 1 from workshop_members where user_id = auth.uid())
  );

-- Owner or admin can update
create policy "vehicles_update" on vehicles
  for update using (
    owner_id = auth.uid()
    or is_admin()
  );

-- ─────────────────────────────────────────
-- SERVICE RECORDS
-- ─────────────────────────────────────────

-- Public: can see public records on public vehicles
-- Workshop member: can see records they created or on their workshop
-- Owner: can see all records on their vehicle
create policy "service_records_select" on service_records
  for select using (
    is_admin()
    or created_by = auth.uid()
    or is_workshop_member(workshop_id)
    or exists(select 1 from vehicles v where v.id = vehicle_id and v.owner_id = auth.uid())
    or (
      visibility = 'public'
      and exists(select 1 from vehicles v where v.id = vehicle_id and v.history_visibility = 'public')
    )
  );

-- Workshop mechanics can create records
create policy "service_records_insert" on service_records
  for insert with check (
    is_admin()
    or is_workshop_member(workshop_id)
  );

-- Only the creating workshop can update
create policy "service_records_update" on service_records
  for update using (
    is_admin()
    or is_workshop_member(workshop_id)
  );

-- ─────────────────────────────────────────
-- SERVICE MEDIA
-- ─────────────────────────────────────────

create policy "service_media_select" on service_media
  for select using (
    is_admin()
    or uploaded_by = auth.uid()
    or exists(
      select 1 from service_records sr
      where sr.id = service_record_id
        and (
          is_workshop_member(sr.workshop_id)
          or exists(select 1 from vehicles v where v.id = sr.vehicle_id and v.owner_id = auth.uid())
          or (sr.visibility = 'public' and exists(
            select 1 from vehicles v2 where v2.id = sr.vehicle_id and v2.history_visibility = 'public'
          ))
        )
    )
  );

create policy "service_media_insert" on service_media
  for insert with check (
    uploaded_by = auth.uid()
    and exists(
      select 1 from service_records sr
      join workshop_members wm on wm.workshop_id = sr.workshop_id
      where sr.id = service_record_id and wm.user_id = auth.uid()
    )
  );

-- ─────────────────────────────────────────
-- BOOKINGS
-- ─────────────────────────────────────────

create policy "bookings_select" on bookings
  for select using (
    is_admin()
    or requester_id = auth.uid()
    or is_workshop_member(workshop_id)
  );

create policy "bookings_insert" on bookings
  for insert with check (true); -- Anyone can create a booking (including anonymous)

create policy "bookings_update_workshop" on bookings
  for update using (
    is_admin()
    or is_workshop_member(workshop_id)
    or requester_id = auth.uid()
  );

-- ─────────────────────────────────────────
-- VEHICLE ACCESS GRANTS
-- ─────────────────────────────────────────

create policy "grants_select" on vehicle_access_grants
  for select using (
    granted_to = auth.uid()
    or granted_by = auth.uid()
    or is_admin()
  );

create policy "grants_insert" on vehicle_access_grants
  for insert with check (
    granted_by = auth.uid()
    and exists(select 1 from vehicles where id = vehicle_id and owner_id = auth.uid())
  );

create policy "grants_delete" on vehicle_access_grants
  for delete using (
    granted_by = auth.uid() or is_admin()
  );

-- ─────────────────────────────────────────
-- QR SCANS
-- ─────────────────────────────────────────

create policy "qr_scans_insert" on qr_scans
  for insert with check (true); -- Public can log scans

create policy "qr_scans_select" on qr_scans
  for select using (
    is_admin()
    or exists(select 1 from vehicles where id = vehicle_id and owner_id = auth.uid())
  );
