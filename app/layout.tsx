import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/providers/app-providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Car Rental",
  description: "Rent the right car for your next trip",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // InitColorSchemeScript adds the light/dark class before React hydrates.
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        {/* Applies the saved light/dark choice before first paint, so there's no flash. */}
        <InitColorSchemeScript attribute="class" />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
