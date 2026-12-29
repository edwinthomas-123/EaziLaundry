import type { Metadata } from "next";
import "./globals.css";
import { GlobalShopDock } from "@/components/GlobalShopDock";

export const metadata: Metadata = {
  title: "EaziLaundry — Garment Tagging, Rack Tracker & Pickup Slots",
  description: "EaziBusiness Ecosystem • Smart Laundry & Dry Cleaning Management",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#E3EBF0] text-[#0B5374] antialiased">{children}
        <GlobalShopDock /></body>
    </html>
  );
}
