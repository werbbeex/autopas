"use client";

import { useState } from "react";
import { formatDate, SERVICE_TYPE_LABELS, getVehicleLabel } from "@/lib/utils";
import type { Booking } from "@/types";
import { createClient } from "@/lib/supabase/client";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, Clock, Car } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_CONFIG = {
  pending: { label: "Čakajúce", color: "bg-orange-100 text-orange-700", icon: Clock },
  confirmed: { label: "Potvrdené", color: "bg-blue-100 text-blue-700", icon: CheckCircle },
  in_progress: { label: "Prebieha", color: "bg-purple-100 text-purple-700", icon: Clock },
  completed: { label: "Dokončené", color: "bg-green-100 text-green-700", icon: CheckCircle },
  cancelled: { label: "Zrušené", color: "bg-red-100 text-red-700", icon: XCircle },
};

const FILTER_TABS = [
  { key: "pending", label: "Čakajúce" },
  { key: "confirmed", label: "Potvrdené" },
  { key: "completed", label: "Dokončené" },
  { key: "all", label: "Všetky" },
] as const;

export function BookingList({ bookings, workshopId }: { bookings: any[]; workshopId: string }) {
  const [filter, setFilter] = useState<string>("pending");
  const [loading, setLoading] = useState<string | null>(null);
  const supabase = createClient();
  const router = useRouter();

  const filtered = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  async function updateStatus(id: string, status: string) {
    setLoading(id);
    const { error } = await supabase
      .from("bookings")
      .update({ status, confirmed_at: status === "confirmed" ? new Date().toISOString() : null })
      .eq("id", id);

    if (error) toast.error("Chyba pri aktualizácii");
    else toast.success("Stav aktualizovaný");
    setLoading(null);
    router.refresh();
  }

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex gap-1 bg-muted rounded-lg p-1 mb-4 w-fit">
        {FILTER_TABS.map((tab) => {
          const count = tab.key === "all" ? bookings.length : bookings.filter((b) => b.status === tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                filter === tab.key
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              {count > 0 && (
                <span className="ml-1.5 text-xs bg-muted-foreground/20 px-1.5 py-0.5 rounded-full">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center">
          <p className="text-muted-foreground text-sm">Žiadne rezervácie v tejto kategórii</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => {
            const cfg = STATUS_CONFIG[booking.status as keyof typeof STATUS_CONFIG];
            const StatusIcon = cfg?.icon ?? Clock;

            return (
              <div
                key={booking.id}
                className="rounded-xl border border-border bg-card p-5 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium", cfg?.color)}>
                        <StatusIcon className="size-3" />
                        {cfg?.label}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {SERVICE_TYPE_LABELS[booking.service_type as keyof typeof SERVICE_TYPE_LABELS]}
                      </span>
                    </div>
                    <p className="font-semibold">{booking.contact_name}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground flex-wrap">
                      <span>{booking.contact_phone}</span>
                      {booking.vehicle && (
                        <span className="flex items-center gap-1">
                          <Car className="size-3" />
                          {getVehicleLabel(booking.vehicle)}
                        </span>
                      )}
                      <span>{formatDate(booking.requested_at, "d. M. yyyy HH:mm")}</span>
                    </div>
                    {booking.description && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{booking.description}</p>
                    )}
                  </div>

                  {/* Actions */}
                  {booking.status === "pending" && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => updateStatus(booking.id, "confirmed")}
                        disabled={loading === booking.id}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
                      >
                        <CheckCircle className="size-3.5" />
                        Potvrdiť
                      </button>
                      <button
                        onClick={() => updateStatus(booking.id, "cancelled")}
                        disabled={loading === booking.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50 transition-colors"
                      >
                        <XCircle className="size-3.5" />
                        Odmietnuť
                      </button>
                    </div>
                  )}
                  {booking.status === "confirmed" && (
                    <button
                      onClick={() => updateStatus(booking.id, "completed")}
                      disabled={loading === booking.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors flex-shrink-0"
                    >
                      <CheckCircle className="size-3.5" />
                      Dokončiť
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
