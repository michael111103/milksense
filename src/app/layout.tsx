import { ContentProvider } from "@/components/ContentProvider";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "MilkSense by forMama", template: "%s · MilkSense" },
  description: "Pahami kemungkinan penyebab ASI terasa kurang sebelum memilih ASI booster. Dikurasi tim klinis forMama.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#F4F6F9", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body><ContentProvider>{children}</ContentProvider></body>
    </html>
  );
}
