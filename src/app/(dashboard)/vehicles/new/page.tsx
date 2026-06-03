import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NewVehicleForm } from "@/components/vehicles/NewVehicleForm";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Nové vozidlo" };

export default async function NewVehiclePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("workshop_members")
    .select("workshop_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) redirect("/dashboard");

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <Link
        href="/vehicles"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ChevronLeft className="size-4" />
        Späť
      </Link>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Registrovať vozidlo</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Vozidlo s týmto VIN / ŠPZ ešte nie je v systéme
        </p>
      </div>
      <NewVehicleForm workshopId={membership.workshop_id} userId={user.id} />
    </div>
  );
}
