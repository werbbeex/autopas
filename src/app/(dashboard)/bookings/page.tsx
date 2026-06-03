import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BookingList } from "@/components/bookings/BookingList";

export const metadata = { title: "Rezervácie" };

export default async function BookingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("workshop_members")
    .select("workshop_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) redirect("/dashboard");

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, vehicle:vehicles(make, model, year, license_plate)")
    .eq("workshop_id", membership.workshop_id)
    .order("requested_at", { ascending: true });

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Rezervácie</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Správa online rezervácií zákazníkov
        </p>
      </div>
      <BookingList
        bookings={bookings ?? []}
        workshopId={membership.workshop_id}
      />
    </div>
  );
}
