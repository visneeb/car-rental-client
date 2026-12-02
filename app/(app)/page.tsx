"use client";

import { Bus, Car, CarFront, Gauge, Gem, Truck, Zap } from "lucide-react";
import {
  IconCardSection,
  type IconCardItem,
} from "@/components/shared/icon-card-section";
import { PageHero } from "@/components/shared/page-hero";
import { useUser } from "@/providers/user-context";

// Matches the CarCategory enum in server/prisma/enums/common.prisma.
const categories: IconCardItem[] = [
  { title: "Economy", blurb: "Low cost, easy to park", icon: Car },
  { title: "Compact", blurb: "Small and efficient", icon: Car },
  { title: "Sedan", blurb: "Comfort for every day", icon: CarFront },
  { title: "SUV", blurb: "Room for family and gear", icon: CarFront },
  { title: "Pickup", blurb: "Built to haul", icon: Truck },
  { title: "Van", blurb: "Seats for the whole group", icon: Bus },
  { title: "Luxury", blurb: "Arrive in style", icon: Gem },
  { title: "Sports", blurb: "Made for the open road", icon: Gauge },
  { title: "Electric", blurb: "Zero emissions", icon: Zap },
];

export default function Home() {
  const firstName = useUser().profile?.firstName;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
      <PageHero
        eyebrow={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        title="Find the right car for your next trip"
      />
      <IconCardSection
        id="categories"
        title="Browse by category"
        items={categories}
      />
    </main>
  );
}
