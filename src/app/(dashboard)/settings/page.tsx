import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { WorkshopSettingsForm } from "@/components/settings/WorkshopSettingsForm";

export const metadata = { title: "Nastavenia" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  const { data: membership } = await supabase
    .from("workshop_members")
    .select("*, workshop:workshops(*)")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Nastavenia</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Správa profilu a dielne</p>
      </div>

      <SettingsForm profile={profile} />

      {membership?.workshop && profile.role === "workshop_owner" && (
        <WorkshopSettingsForm workshop={membership.workshop as any} />
      )}
    </div>
  );
}
