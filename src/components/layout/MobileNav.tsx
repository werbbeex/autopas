"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, QrCode, LayoutDashboard, Car, CalendarDays, Settings, LogOut } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import type { Profile } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function MobileNav({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const isWorkshop = profile.role === "workshop_owner" || profile.role === "workshop_mechanic";

  const nav = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/vehicles", label: "Vozidlá", icon: Car },
    ...(isWorkshop ? [{ href: "/bookings", label: "Rezervácie", icon: CalendarDays }] : []),
    { href: "/settings", label: "Nastavenia", icon: Settings },
  ];

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <>
      <header className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-border bg-card sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-lg bg-primary flex items-center justify-center">
            <QrCode className="size-3.5 text-white" />
          </div>
          <span className="font-semibold text-sm">GaragePassport</span>
        </div>
        <button onClick={() => setOpen(true)} className="text-muted-foreground hover:text-foreground">
          <Menu className="size-5" />
        </button>
      </header>

      {/* Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-card border-l border-border flex flex-col">
            <div className="flex items-center justify-between px-4 h-14 border-b border-border">
              <span className="font-semibold text-sm">Menu</span>
              <button onClick={() => setOpen(false)} className="text-muted-foreground">
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-0.5">
              {nav.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-border">
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted mb-2">
                <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                  {getInitials(profile.full_name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{profile.full_name || "Bez mena"}</p>
                  <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
                </div>
              </div>
              <button
                onClick={signOut}
                className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="size-4" />
                Odhlásiť sa
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
