import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Car, FileText, CalendarDays, Plus, ArrowRight, TrendingUp } from "lucide-react";
import { formatDate, formatMileage, getVehicleLabel, SERVICE_TYPE_LABELS } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  const isWorkshop = profile.role === "workshop_owner" || profile.role === "workshop_mechanic";

  // Get workshop membership
  const { data: membership } = await supabase
    .from("workshop_members")
    .select("*, workshop:workshops(*)")
    .eq("user_id", user.id)
    .maybeSingle();

  // Workshop stats
  let stats = null;
  let recentRecords: any[] = [];
  let pendingBookings: any[] = [];

  if (isWorkshop && membership) {
    const { data: statsData } = await supabase
      .rpc("get_workshop_stats", { p_workshop_id: membership.workshop_id });
    stats = statsData;

    const { data: records } = await supabase
      .from("service_records")
      .select("*, vehicle:vehicles(make, model, year, license_plate)")
      .eq("workshop_id", membership.workshop_id)
      .order("serviced_at", { ascending: false })
      .limit(5);
    recentRecords = records ?? [];

    const { data: bookings } = await supabase
      .from("bookings")
      .select("*")
      .eq("workshop_id", membership.workshop_id)
      .eq("status", "pending")
      .order("requested_at")
      .limit(5);
    pendingBookings = bookings ?? [];
  }

  // Vehicle owner: get their vehicles
  let myVehicles: any[] = [];
  if (!isWorkshop) {
    const { data: vehicles } = await supabase
      .from("vehicles")
      .select("*")
      .eq("owner_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(6);
    myVehicles = vehicles ?? [];
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">
          Dobrý deň, {profile.full_name?.split(" ")[0] ?? "používateľ"} 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          {isWorkshop && membership?.workshop
            ? `${(membership.workshop as any).name} — ${(membership.workshop as any).address_city}`
            : "Prehľad vašich vozidiel"}
        </p>
      </div>

      {/* Workshop view */}
      {isWorkshop && stats && (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Celkom vozidiel", value: stats.total_vehicles, icon: Car, color: "text-blue-500" },
              { label: "Servisných záznamov", value: stats.total_records, icon: FileText, color: "text-green-500" },
              { label: "Tento mesiac", value: stats.records_this_month, icon: TrendingUp, color: "text-purple-500" },
              { label: "Čakajúce rezervácie", value: stats.pending_bookings, icon: CalendarDays, color: "text-orange-500" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <s.icon className={`size-4 ${s.color}`} />
                </div>
                <p className="text-3xl font-bold">{s.value ?? 0}</p>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-3">
            <Link
              href="/vehicles/new"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Plus className="size-4" />
              Nový servisný záznam
            </Link>
            <Link
              href="/vehicles/search"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
            >
              Vyhľadať vozidlo
            </Link>
          </div>

          {/* Recent records */}
          {recentRecords.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">Posledné záznamy</h2>
                <Link href="/vehicles" className="text-sm text-primary hover:underline flex items-center gap-1">
                  Všetky <ArrowRight className="size-3" />
                </Link>
              </div>
              <div className="rounded-xl border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Vozidlo</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Typ servisu</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Km</th>
                      <th className="text-left px-4 py-3 font-medium text-muted-foreground">Dátum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {recentRecords.map((r) => (
                      <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <Link href={`/vehicles/${r.vehicle_id}`} className="font-medium hover:text-primary">
                            {r.vehicle ? getVehicleLabel(r.vehicle) : "—"}
                          </Link>
                          {r.vehicle?.license_plate && (
                            <span className="ml-2 text-xs text-muted-foreground">{r.vehicle.license_plate}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                          {SERVICE_TYPE_LABELS[r.service_type] ?? r.service_type}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                          {formatMileage(r.mileage)}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {formatDate(r.serviced_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pending bookings */}
          {pendingBookings.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">
                  Čakajúce rezervácie
                  <span className="ml-2 inline-flex items-center justify-center size-5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold">
                    {pendingBookings.length}
                  </span>
                </h2>
                <Link href="/bookings" className="text-sm text-primary hover:underline flex items-center gap-1">
                  Všetky <ArrowRight className="size-3" />
                </Link>
              </div>
              <div className="space-y-2">
                {pendingBookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
                    <div>
                      <p className="font-medium text-sm">{b.contact_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {SERVICE_TYPE_LABELS[b.service_type]} · {formatDate(b.requested_at, "d. M. yyyy HH:mm")}
                      </p>
                    </div>
                    <Link href={`/bookings/${b.id}`} className="text-xs text-primary hover:underline">
                      Zobraziť
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Vehicle owner view */}
      {!isWorkshop && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Moje vozidlá</h2>
            <Link
              href="/vehicles/claim"
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              <Plus className="size-3.5" />
              Pridať vozidlo
            </Link>
          </div>
          {myVehicles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <Car className="size-10 text-muted-foreground mx-auto mb-3" />
              <p className="font-medium">Zatiaľ žiadne vozidlá</p>
              <p className="text-sm text-muted-foreground mt-1">
                Pridajte vozidlo pomocou VIN alebo ŠPZ
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {myVehicles.map((v) => (
                <Link
                  key={v.id}
                  href={`/vehicles/${v.id}`}
                  className="rounded-xl border border-border bg-card p-5 hover:border-primary/40 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <Car className="size-8 text-muted-foreground group-hover:text-primary transition-colors" />
                    {v.license_plate && (
                      <span className="text-xs font-mono bg-muted px-2 py-1 rounded">{v.license_plate}</span>
                    )}
                  </div>
                  <p className="font-semibold">{getVehicleLabel(v)}</p>
                  {v.current_mileage && (
                    <p className="text-sm text-muted-foreground mt-1">{formatMileage(v.current_mileage)}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
