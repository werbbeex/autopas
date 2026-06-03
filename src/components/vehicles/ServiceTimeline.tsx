import Link from "next/link";
import { formatDate, formatMileage, SERVICE_TYPE_LABELS } from "@/lib/utils";
import type { VehicleTimelineEntry } from "@/types";
import {
  Wrench, Camera, FileText, MapPin, Gauge,
  Droplets, Disc, Zap, Car, Wind, Settings
} from "lucide-react";

const SERVICE_ICONS: Record<string, React.ElementType> = {
  oil_change: Droplets,
  tire_change: Car,
  brake_service: Disc,
  engine_repair: Settings,
  transmission: Settings,
  electrical: Zap,
  bodywork: Car,
  inspection: FileText,
  ac_service: Wind,
  suspension: Car,
  exhaust: Wind,
  diagnostic: Zap,
  other: Wrench,
};

const SERVICE_COLORS: Record<string, string> = {
  oil_change: "bg-yellow-100 text-yellow-700",
  tire_change: "bg-gray-100 text-gray-700",
  brake_service: "bg-red-100 text-red-700",
  engine_repair: "bg-orange-100 text-orange-700",
  electrical: "bg-blue-100 text-blue-700",
  inspection: "bg-green-100 text-green-700",
  diagnostic: "bg-purple-100 text-purple-700",
  default: "bg-muted text-muted-foreground",
};

interface ServiceTimelineProps {
  entries: VehicleTimelineEntry[];
}

export function ServiceTimeline({ entries }: ServiceTimelineProps) {
  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-10 text-center">
        <Wrench className="size-8 text-muted-foreground mx-auto mb-3" />
        <p className="font-medium">Zatiaľ žiadne záznamy</p>
        <p className="text-sm text-muted-foreground mt-1">
          História sa zobrazí po prvom servise
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-5 top-4 bottom-4 w-px bg-border" />

      <div className="space-y-4">
        {entries.map((entry, index) => {
          const Icon = SERVICE_ICONS[entry.service_type] ?? Wrench;
          const colorClass = SERVICE_COLORS[entry.service_type] ?? SERVICE_COLORS.default;

          return (
            <Link
              key={entry.id}
              href={`/records/${entry.id}`}
              className="flex gap-4 group"
            >
              {/* Icon dot */}
              <div className={`relative z-10 flex-shrink-0 size-10 rounded-full ${colorClass} flex items-center justify-center ring-2 ring-background transition-transform group-hover:scale-110`}>
                <Icon className="size-4" />
              </div>

              {/* Card */}
              <div className="flex-1 min-w-0 rounded-xl border border-border bg-card p-4 hover:border-primary/40 hover:shadow-sm transition-all">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div>
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {SERVICE_TYPE_LABELS[entry.service_type] ?? entry.service_type}
                    </span>
                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                      {entry.title}
                    </h3>
                  </div>
                  <time className="text-xs text-muted-foreground flex-shrink-0">
                    {formatDate(entry.serviced_at)}
                  </time>
                </div>

                {entry.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {entry.description}
                  </p>
                )}

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Gauge className="size-3" />
                    {formatMileage(entry.mileage)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3" />
                    {entry.workshop_name}
                    {entry.workshop_city && `, ${entry.workshop_city}`}
                  </span>
                  {entry.media_count > 0 && (
                    <span className="flex items-center gap-1">
                      <Camera className="size-3" />
                      {entry.media_count} foto
                    </span>
                  )}
                  {entry.parts_count > 0 && (
                    <span className="flex items-center gap-1">
                      <Settings className="size-3" />
                      {entry.parts_count} dielov
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
