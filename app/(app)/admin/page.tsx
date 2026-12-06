"use client";

import {
  CalendarCheck,
  CarFront,
  ChartColumn,
  PackagePlus,
  ShieldCheck,
  Users,
} from "lucide-react";
import { BookingHeadlines } from "@/components/admin/booking-headlines";
import {
  IconCardSection,
  type IconCardItem,
} from "@/components/shared/icon-card-section";
import { PageHero } from "@/components/shared/page-hero";
import { ROUTES } from "@/config/routes";
import { isSuperAdmin } from "@/lib/roles";
import { useUser } from "@/providers/user-context";

const sections: IconCardItem[] = [
  {
    href: ROUTES.admin.cars,
    title: "Cars",
    blurb: "Add, edit and retire fleet vehicles",
    icon: CarFront,
  },
  {
    href: ROUTES.admin.addOns,
    title: "Add-ons",
    blurb: "GPS, child seats, insurance and other extras",
    icon: PackagePlus,
  },
  {
    href: ROUTES.admin.bookings,
    title: "Bookings",
    blurb: "Review and manage reservations",
    icon: CalendarCheck,
  },
  {
    href: ROUTES.admin.users,
    title: "Users",
    blurb: "Manage customer and staff accounts",
    icon: Users,
  },
  {
    href: ROUTES.admin.reports,
    title: "Reports",
    blurb: "Booking totals, trends and branches",
    icon: ChartColumn,
  },
];

// The permissions API is SUPER_ADMIN only (server/src/modules/roles/role.routes.ts).
const rolesSection: IconCardItem = {
  href: ROUTES.admin.roles,
  title: "Roles & permissions",
  blurb: "Choose what each role is allowed to do",
  icon: ShieldCheck,
};

export default function AdminDashboard() {
  const user = useUser();
  const firstName = user.profile?.firstName;
  const cards = isSuperAdmin(user) ? [...sections, rolesSection] : sections;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
      <PageHero
        eyebrow={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        title="Admin dashboard"
      />
      <BookingHeadlines />
      <IconCardSection id="manage" title="Manage" items={cards} />
    </main>
  );
}
