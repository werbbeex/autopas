"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";
import { useRouter } from "next/navigation";

const schema = z.object({
  full_name: z.string().min(1, "Meno je povinné"),
  phone: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function SettingsForm({ profile }: { profile: Profile }) {
  const supabase = createClient();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: profile.full_name ?? "",
      phone: profile.phone ?? "",
    },
  });

  async function onSubmit(data: FormData) {
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: data.full_name, phone: data.phone || null })
      .eq("id", profile.id);

    if (error) toast.error("Chyba pri ukladaní");
    else {
      toast.success("Profil uložený");
      router.refresh();
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="font-semibold mb-4">Osobné údaje</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Meno a priezvisko</label>
          <input
            {...register("full_name")}
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {errors.full_name && <p className="text-destructive text-xs mt-1">{errors.full_name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">E-mail</label>
          <input
            type="email"
            value={profile.email}
            disabled
            className="w-full rounded-lg border border-input bg-muted px-3 py-2.5 text-sm text-muted-foreground cursor-not-allowed"
          />
          <p className="text-xs text-muted-foreground mt-1">E-mail nie je možné zmeniť</p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Telefón</label>
          <input
            {...register("phone")}
            type="tel"
            placeholder="+421 900 000 000"
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? "Ukladám..." : "Uložiť zmeny"}
          </button>
        </div>
      </form>
    </div>
  );
}
