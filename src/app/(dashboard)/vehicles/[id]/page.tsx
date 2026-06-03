import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ServiceTimeline } from "@/components/vehicles/ServiceTimeline";
import { VehicleHeader } from "@/components/vehicles/VehicleHeader";
import { QrCodeDisplay } from "@/components/vehicles/QrCodeDisplay";
import { Plus } from "lucide-react";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vehicles")
    .select("make, model, year")
    .eq("id", params.id)
    .single();
  if (!data) return { title: "Vozidlo nenájdené" };
  return { title: `${data.year} ${data.make} ${data.model}` };
}

export default async function VehicleDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!vehicle) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const isWorkshop = profile?.role === "workshop_owner" || profile?.role === "workshop_mechanic";
  const isOwner = vehicle.owner_id === user.id;

  // Get timeline
  const { data: timeline } = await supabase.rpc("get_vehicle_timeline", {
    p_vehicle_id: params.id,
    p_viewer_role: isWorkshop ? "workshop" : isOwner ? "owner" : "public",
  });

  // Get membership for creating records
  const { data: membership } = await supabase
    .from("workshop_members")
    .select("workshop_id")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <VehicleHeader vehicle={vehicle} isOwner={isOwner} isWorkshop={isWorkshop} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline - main column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">Servisná história</h2>
            {isWorkshop && membership && (
              <Link
                href={`/vehicles/${params.id}/record/new?workshop=${membership.workshop_id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Plus className="size-3.5" />
                Nový záznam
              </Link>
            )}
          </div>
          <ServiceTimeline entries={timeline ?? []} />
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <QrCodeDisplay qrCode={vehicle.qr_code} vehicleLabel={`${vehicle.year} ${vehicle.make} ${vehicle.model}`} />

          {/* Vehicle specs */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-semibold text-sm mb-3">Technické údaje</h3>
            <dl className="space-y-2 text-sm">
              {[
                { label: "VIN", value: vehicle.vin },
                { label: "ŠPZ", value: vehicle.license_plate },
                { label: "Motor", value: vehicle.engine },
                { label: "Palivo", value: vehicle.fuel_type },
                { label: "Prevodovka", value: vehicle.transmission },
                { label: "Farba", value: vehicle.color },
              ].filter(i => i.value).map((item) => (
                <div key={item.label} className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="font-medium font-mono text-xs text-right">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
