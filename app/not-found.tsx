import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";

// Server Component: Next sends this with every page, so it stays free of client logic.
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <p className="text-sm font-semibold tracking-widest text-primary uppercase">
        404
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">
        This page doesn&apos;t exist yet, or it has moved.
      </p>
      <Button asChild className="mt-2 rounded-full">
        <Link href={ROUTES.home}>Back to home</Link>
      </Button>
    </main>
  );
}
