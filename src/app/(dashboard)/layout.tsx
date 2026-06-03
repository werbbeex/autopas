import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  // Get workshop membership if applicable
  const { data: membership } = await supabase
    .from("workshop_members")
    .select("*, workshop:workshops(*)")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar profile={profile} membership={membership} />
      <div className="flex-1 flex flex-col min-w-0">
        <MobileNav profile={profile} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
