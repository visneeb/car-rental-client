import { CarFront } from "lucide-react";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16">
      <RedirectIfSignedIn />
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <p className="flex items-center gap-2 text-lg font-semibold">
        <CarFront className="size-6 text-primary" aria-hidden />
        Car Rental
      </p>
      <div className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        {children}
      </div>
    </main>
  );
}
