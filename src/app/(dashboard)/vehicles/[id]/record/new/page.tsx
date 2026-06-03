import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NewServiceRecordForm } from "@/components/service-records/NewServiceRecordForm";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { getVehicleLabel } from "@/lib/utils";

export const metadata = { title: "Nový servisný záznam" };

export default async function NewServiceRecordPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { workshop?: string };
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!vehicle) notFound();

  const { data: membership } = await supabase
    .from("workshop_members")
    .select("*, workshop:workshops(id, name)")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) redirect(`/vehicles/${params.id}`);

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <Link
        href={`/vehicles/${params.id}`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ChevronLeft className="size-4" />
        {getVehicleLabel(vehicle)}
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">Nový servisný záznam</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {getVehicleLabel(vehicle)} · {vehicle.license_plate}
        </p>
      </div>

      <NewServiceRecordForm
        vehicle={vehicle}
        workshopId={membership.workshop_id}
        workshopName={(membership.workshop as any)?.name ?? ""}
        userId={user.id}
      />
    </div>
  );
}
