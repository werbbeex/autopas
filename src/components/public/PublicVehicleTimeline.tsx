import { formatDate, formatMileage, SERVICE_TYPE_LABELS } from "@/lib/utils";
import type { VehicleTimelineEntry } from "@/types";
import { MapPin, Gauge, Camera, CheckCircle, Wrench } from "lucide-react";

export function PublicVehicleTimeline({ entries }: { entries: VehicleTimelineEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-12">
        <Wrench className="size-8 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground">Žiadne záznamy v histórii</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <div
          key={entry.id}
          className="rounded-xl border border-border bg-card p-4 hover:shadow-sm transition-shadow"
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                  {SERVICE_TYPE_LABELS[entry.service_type] ?? entry.service_type}
                </span>
                <CheckCircle className="size-3.5 text-green-500 flex-shrink-0" />
              </div>
              <h3 className="font-semibold text-sm">{entry.title}</h3>
              {entry.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{entry.description}</p>
              )}
            </div>
            <time className="text-xs text-muted-foreground flex-shrink-0 font-medium">
              {formatDate(entry.serviced_at)}
            </time>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
            <span className="flex items-center gap-1">
              <Gauge className="size-3" />
              {formatMileage(entry.mileage)}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="size-3" />
              {entry.workshop_name}, {entry.workshop_city}
            </span>
            {entry.media_count > 0 && (
              <span className="flex items-center gap-1">
                <Camera className="size-3" />
                {entry.media_count} foto
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
