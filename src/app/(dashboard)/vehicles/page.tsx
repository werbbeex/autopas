import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { VehicleSearchBar } from "@/components/vehicles/VehicleSearchBar";
import { Plus, Car } from "lucide-react";
import { formatMileage, getVehicleLabel } from "@/lib/utils";

export const metadata = { title: "Vozidlá" };

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const q = searchParams.q?.trim() ?? "";
  let vehicles: any[] = [];

  if (q.length >= 2) {
    const { data } = await supabase.rpc("search_vehicles", { query: q });
    vehicles = data ?? [];
  } else {
    // Workshop: show recent vehicles serviced here
    const { data: membership } = await supabase
      .from("workshop_members")
      .select("workshop_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (membership) {
      const { data } = await supabase
        .from("service_records")
        .select("vehicle:vehicles(id, make, model, year, license_plate, vin, current_mileage)")
        .eq("workshop_id", membership.workshop_id)
        .order("serviced_at", { ascending: false })
        .limit(50);
      // Deduplicate
      const seen = new Set();
      vehicles = (data ?? [])
        .map((r: any) => r.vehicle)
        .filter((v: any) => {
          if (!v || seen.has(v.id)) return false;
          seen.add(v.id);
          return true;
        });
    } else {
      // Owner: their own vehicles
      const { data } = await supabase
        .from("vehicles")
        .select("*")
        .eq("owner_id", user.id)
        .order("updated_at", { ascending: false });
      vehicles = data ?? [];
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Vozidlá</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Vyhľadajte vozidlo alebo vytvorte nový servisný záznam
          </p>
        </div>
        <Link
          href="/vehicles/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Nové vozidlo</span>
        </Link>
      </div>

      <VehicleSearchBar defaultValue={q} />

      {vehicles.length === 0 && q.length >= 2 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <Car className="size-10 text-muted-foreground mx-auto mb-3" />
          <p className="font-medium">Vozidlo nenájdené</p>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            Zadajte VIN alebo ŠPZ pre vyhľadávanie
          </p>
          <Link
            href="/vehicles/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="size-4" />
            Zaregistrovať nové vozidlo
          </Link>
        </div>
      ) : vehicles.length > 0 ? (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="divide-y divide-border">
            {vehicles.map((v) => (
              <Link
                key={v.id}
                href={`/vehicles/${v.id}`}
                className="flex items-center justify-between px-4 py-4 hover:bg-muted/30 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="size-10 rounded-xl bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors">
                    <Car className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <div>
                    <p className="font-medium group-hover:text-primary transition-colors">
                      {getVehicleLabel(v)}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {v.license_plate && (
                        <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{v.license_plate}</span>
                      )}
                      {v.vin && (
                        <span className="text-xs text-muted-foreground font-mono hidden sm:inline">
                          VIN: {v.vin}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  {v.current_mileage && (
                    <p className="text-sm text-muted-foreground">{formatMileage(v.current_mileage)}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <Car className="size-10 text-muted-foreground mx-auto mb-3" />
          <p className="font-medium">Zadajte VIN alebo ŠPZ</p>
          <p className="text-sm text-muted-foreground mt-1">
            Vyhľadajte existujúce vozidlo alebo zaregistrujte nové
          </p>
        </div>
      )}
    </div>
  );
}
