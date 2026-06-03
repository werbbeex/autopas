"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Car,
  CalendarDays,
  Settings,
  QrCode,
  LogOut,
  Shield,
  Users,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import type { Profile, WorkshopMember } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface SidebarProps {
  profile: Profile;
  membership: (WorkshopMember & { workshop: { name: string; address_city: string } | null }) | null;
}

export function Sidebar({ profile, membership }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const isWorkshop = profile.role === "workshop_owner" || profile.role === "workshop_mechanic";
  const isAdmin = profile.role === "admin";

  const nav = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/vehicles", label: "Vozidlá", icon: Car },
    ...(isWorkshop ? [{ href: "/bookings", label: "Rezervácie", icon: CalendarDays }] : []),
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: Shield }, { href: "/admin/workshops", label: "Servisy", icon: Users }] : []),
    { href: "/settings", label: "Nastavenia", icon: Settings },
  ];

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-card min-h-screen">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-border">
        <div className="size-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <QrCode className="size-4 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm leading-none">GaragePassport</p>
          {membership?.workshop && (
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {membership.workshop.name}
            </p>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="size-4 flex-shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors group">
          <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary flex-shrink-0">
            {getInitials(profile.full_name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{profile.full_name || "Bez mena"}</p>
            <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
          </div>
          <button
            onClick={signOut}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
            title="Odhlásiť sa"
          >
            <LogOut className="size-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
