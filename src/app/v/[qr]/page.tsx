import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { PublicVehicleTimeline } from "@/components/public/PublicVehicleTimeline";
import { QrCode, Shield, CheckCircle } from "lucide-react";
import { getVehicleLabel, formatMileage } from "@/lib/utils";
import { headers } from "next/headers";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: { qr: string } }): Promise<Metadata> {
  const supabase = await createAdminClient();
  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("make, model, year")
    .eq("qr_code", params.qr)
    .single();

  if (!vehicle) return { title: "Vozidlo nenájdené" };

  return {
    title: `${vehicle.year} ${vehicle.make} ${vehicle.model} — GaragePassport`,
    description: "Overená servisná história vozidla",
  };
}

export default async function PublicVehiclePage({ params }: { params: { qr: string } }) {
  const supabase = await createAdminClient();

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("*")
    .eq("qr_code", params.qr)
    .single();

  if (!vehicle) notFound();

  // Log QR scan
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") ?? undefined;
  await supabase.rpc("log_qr_scan", {
    p_qr_code: params.qr,
    p_user_agent: userAgent,
  });

  if (vehicle.history_visibility !== "public") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-background">
        <div className="text-center max-w-sm">
          <Shield className="size-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-xl font-bold mb-2">História je súkromná</h1>
          <p className="text-muted-foreground text-sm">
            Majiteľ tohto vozidla obmedzil prístup k servisnej histórii.
          </p>
        </div>
      </div>
    );
  }

  // Get timeline (public view)
  const { data: timeline } = await supabase.rpc("get_vehicle_timeline", {
    p_vehicle_id: vehicle.id,
    p_viewer_role: "public",
  });

  // Count records for stats
  const recordCount = timeline?.length ?? 0;
  const firstService = timeline?.[timeline.length - 1];
  const lastService = timeline?.[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-brand-950 text-white">
        <div className="mx-auto max-w-2xl px-4 py-8">
          <div className="flex items-center gap-2 mb-6 opacity-70">
            <QrCode className="size-4" />
            <span className="text-sm">GaragePassport</span>
          </div>
          <h1 className="text-2xl font-bold mb-1">{getVehicleLabel(vehicle)}</h1>
          <div className="flex items-center gap-3 text-brand-200 text-sm">
            {vehicle.license_plate && (
              <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{vehicle.license_plate}</span>
            )}
            {vehicle.current_mileage && (
              <span>{formatMileage(vehicle.current_mileage)}</span>
            )}
          </div>

          {/* Trust badges */}
          <div className="flex gap-3 mt-5 flex-wrap">
            <div className="flex items-center gap-1.5 bg-green-500/20 text-green-300 text-xs px-3 py-1.5 rounded-full">
              <CheckCircle className="size-3.5" />
              {recordCount} overených záznamov
            </div>
            {lastService && (
              <div className="flex items-center gap-1.5 bg-blue-500/20 text-blue-300 text-xs px-3 py-1.5 rounded-full">
                <Shield className="size-3.5" />
                Naposledy servisované: {new Date(lastService.serviced_at).toLocaleDateString("sk-SK")}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="font-semibold mb-6">Servisná história</h2>
        <PublicVehicleTimeline entries={timeline ?? []} />
      </div>

      {/* Footer */}
      <div className="border-t border-border py-6 px-4 text-center">
        <p className="text-xs text-muted-foreground">
          Servisná história overená cez{" "}
          <a href="/" className="text-primary hover:underline">GaragePassport</a>
          {" "}— digitálna identita vozidla
        </p>
      </div>
    </div>
  );
}
