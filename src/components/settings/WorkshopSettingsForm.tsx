"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { createClient } from "@/lib/supabase/client";
import { workshopSchema, type WorkshopInput } from "@/lib/validations";
import type { Workshop } from "@/types";
import { useRouter } from "next/navigation";
import { CheckCircle } from "lucide-react";

export function WorkshopSettingsForm({ workshop }: { workshop: Workshop }) {
  const supabase = createClient();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<WorkshopInput>({
    resolver: zodResolver(workshopSchema),
    defaultValues: {
      name: workshop.name,
      description: workshop.description ?? "",
      address_street: workshop.address_street ?? "",
      address_city: workshop.address_city,
      address_zip: workshop.address_zip ?? "",
      address_country: workshop.address_country,
      phone: workshop.phone ?? "",
      email: workshop.email ?? "",
      website: workshop.website ?? "",
    },
  });

  async function onSubmit(data: WorkshopInput) {
    const { error } = await supabase
      .from("workshops")
      .update(data)
      .eq("id", workshop.id);

    if (error) toast.error("Chyba pri ukladaní");
    else {
      toast.success("Dielňa aktualizovaná");
      router.refresh();
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Profil dielne</h2>
        {workshop.is_verified && (
          <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
            <CheckCircle className="size-3.5" />
            Overená dielňa
          </span>
        )}
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Názov dielne *</label>
          <input
            {...register("name")}
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Popis</label>
          <textarea
            {...register("description")}
            rows={2}
            placeholder="Krátky popis vašej dielne..."
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Ulica</label>
            <input
              {...register("address_street")}
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Mesto *</label>
            <input
              {...register("address_city")}
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.address_city && <p className="text-destructive text-xs mt-1">{errors.address_city.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Telefón</label>
            <input
              {...register("phone")}
              type="tel"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">E-mail</label>
            <input
              {...register("email")}
              type="email"
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? "Ukladám..." : "Uložiť dielňu"}
          </button>
        </div>
      </form>
    </div>
  );
}
