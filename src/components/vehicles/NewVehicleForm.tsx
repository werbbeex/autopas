"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { vehicleSchema, type VehicleInput } from "@/lib/validations";
import { FUEL_TYPE_LABELS } from "@/lib/utils";

const CURRENT_YEAR = new Date().getFullYear();

export function NewVehicleForm({ workshopId, userId }: { workshopId: string; userId: string }) {
  const router = useRouter();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VehicleInput>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: { year: CURRENT_YEAR },
  });

  async function onSubmit(data: VehicleInput) {
    const payload = {
      vin: data.vin || null,
      license_plate: data.license_plate || null,
      make: data.make,
      model: data.model,
      year: data.year,
      engine: data.engine || null,
      fuel_type: data.fuel_type || null,
      transmission: data.transmission || null,
      color: data.color || null,
      current_mileage: data.current_mileage || null,
    };

    const { data: vehicle, error } = await supabase
      .from("vehicles")
      .insert(payload)
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        toast.error("Vozidlo s týmto VIN alebo ŠPZ už existuje");
      } else {
        toast.error("Chyba pri registrácii vozidla");
      }
      return;
    }

    toast.success("Vozidlo zaregistrované");
    router.push(`/vehicles/${vehicle.id}/record/new?workshop=${workshopId}`);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold">Identifikácia vozidla</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">VIN</label>
            <input
              {...register("vin")}
              type="text"
              placeholder="17-znakový VIN"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm font-mono uppercase placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.vin && <p className="text-destructive text-xs mt-1">{errors.vin.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">ŠPZ</label>
            <input
              {...register("license_plate")}
              type="text"
              placeholder="napr. BA123AB"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm font-mono uppercase placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold">Základné údaje</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Značka *</label>
            <input
              {...register("make")}
              type="text"
              placeholder="napr. Volkswagen"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.make && <p className="text-destructive text-xs mt-1">{errors.make.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Model *</label>
            <input
              {...register("model")}
              type="text"
              placeholder="napr. Golf"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.model && <p className="text-destructive text-xs mt-1">{errors.model.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Rok výroby *</label>
            <input
              {...register("year", { valueAsNumber: true })}
              type="number"
              min="1960"
              max={CURRENT_YEAR + 1}
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.year && <p className="text-destructive text-xs mt-1">{errors.year.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Aktuálny km stav</label>
            <input
              {...register("current_mileage", { valueAsNumber: true })}
              type="number"
              min="0"
              placeholder="napr. 120000"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="font-semibold">Technické údaje</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Motor</label>
            <input
              {...register("engine")}
              type="text"
              placeholder="napr. 2.0 TDI 110kW"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Palivo</label>
            <select
              {...register("fuel_type")}
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">— vybrať —</option>
              {Object.entries(FUEL_TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Prevodovka</label>
            <select
              {...register("transmission")}
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">— vybrať —</option>
              <option value="manual">Manuál</option>
              <option value="automatic">Automat</option>
              <option value="cvt">CVT</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Farba</label>
            <input
              {...register("color")}
              type="text"
              placeholder="napr. Čierna metalíza"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 rounded-xl border border-border py-3 text-sm font-medium hover:bg-muted transition-colors"
        >
          Zrušiť
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isSubmitting ? "Registrujem..." : "Zaregistrovať vozidlo"}
        </button>
      </div>
    </form>
  );
}
