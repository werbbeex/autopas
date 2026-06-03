"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { QrCode, Wrench, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/types";

const schema = z.object({
  full_name: z.string().min(2, "Meno je povinné"),
  email: z.string().email("Neplatný e-mail"),
  password: z.string().min(8, "Heslo musí mať aspoň 8 znakov"),
  role: z.enum(["workshop_owner", "vehicle_owner"]),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = (searchParams.get("role") === "owner" ? "vehicle_owner" : "workshop_owner") as UserRole;
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: defaultRole },
  });

  const selectedRole = watch("role");

  async function onSubmit(data: FormData) {
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          role: data.role,
        },
      },
    });

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Skontrolujte e-mail pre potvrdenie účtu");
    router.push("/login");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
            <QrCode className="size-4 text-white" />
          </div>
          <span className="font-semibold text-lg">GaragePassport</span>
        </div>

        <div className="rounded-2xl border border-border bg-card p-8">
          <h1 className="text-2xl font-bold mb-1">Vytvoriť účet</h1>
          <p className="text-muted-foreground text-sm mb-6">Zadarmo, žiadna kreditná karta</p>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { value: "workshop_owner", label: "Autoservis", icon: Wrench, desc: "Vytváram servisné záznamy" },
              { value: "vehicle_owner", label: "Majiteľ", icon: User, desc: "Sledujem svoje vozidlá" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setValue("role", opt.value as "workshop_owner" | "vehicle_owner")}
                className={`rounded-xl border p-4 text-left transition-all ${
                  selectedRole === opt.value
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:border-border/80"
                }`}
              >
                <opt.icon className={`size-5 mb-2 ${selectedRole === opt.value ? "text-primary" : "text-muted-foreground"}`} />
                <div className="font-medium text-sm">{opt.label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <input type="hidden" {...register("role")} />

            <div>
              <label className="block text-sm font-medium mb-1.5">Meno a priezvisko</label>
              <input
                {...register("full_name")}
                type="text"
                placeholder="Ján Novák"
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
              {errors.full_name && (
                <p className="text-destructive text-xs mt-1">{errors.full_name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">E-mail</label>
              <input
                {...register("email")}
                type="email"
                placeholder="vas@email.sk"
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
              {errors.email && (
                <p className="text-destructive text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Heslo</label>
              <input
                {...register("password")}
                type="password"
                placeholder="Minimálne 8 znakov"
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
              {errors.password && (
                <p className="text-destructive text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors mt-2"
            >
              {isSubmitting ? "Registrujem..." : "Vytvoriť účet"}
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-4">
            Registráciou súhlasíte s{" "}
            <Link href="/terms" className="underline hover:text-foreground">podmienkami</Link>{" "}
            a{" "}
            <Link href="/privacy" className="underline hover:text-foreground">ochranou osobných údajov</Link>
          </p>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-4">
          Už máte účet?{" "}
          <Link href="/login" className="text-primary font-medium hover:underline">
            Prihláste sa
          </Link>
        </p>
      </div>
    </div>
  );
}
