import Link from "next/link";
import { ChevronLeft, Car, Shield, Eye } from "lucide-react";
import { formatMileage, formatDate, getVehicleLabel } from "@/lib/utils";
import type { Vehicle } from "@/types";

interface VehicleHeaderProps {
  vehicle: Vehicle;
  isOwner: boolean;
  isWorkshop: boolean;
}

export function VehicleHeader({ vehicle, isOwner, isWorkshop }: VehicleHeaderProps) {
  return (
    <div>
      <Link
        href="/vehicles"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
      >
        <ChevronLeft className="size-4" />
        Späť na vozidlá
      </Link>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="bg-gradient-to-r from-brand-950 to-brand-800 px-6 py-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Car className="size-5 text-brand-300" />
                {vehicle.license_plate && (
                  <span className="font-mono text-sm bg-white/10 text-white px-2 py-0.5 rounded">
                    {vehicle.license_plate}
                  </span>
                )}
                {isOwner && (
                  <span className="text-xs bg-green-500/20 text-green-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Shield className="size-3" />
                    Môj
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-bold text-white">{getVehicleLabel(vehicle)}</h1>
              <div className="flex items-center gap-3 mt-2 text-brand-200 text-sm">
                {vehicle.current_mileage && (
                  <span>{formatMileage(vehicle.current_mileage)}</span>
                )}
                {vehicle.engine && <span>·</span>}
                {vehicle.engine && <span>{vehicle.engine}</span>}
              </div>
            </div>
            <div className="text-right text-brand-300 text-xs">
              <Eye className="size-3.5 inline mr-1" />
              {vehicle.history_visibility === "public" ? "Verejná história" : "Súkromná história"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
