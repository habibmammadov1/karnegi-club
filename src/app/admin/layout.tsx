import "@fontsource-variable/montserrat/index.css";
import "./admin.css";
import type { Metadata, Viewport } from "next";

// Admin panelin kök şablonu: saytın şablonundan (header, footer, çat) ayrıdır
export const metadata: Metadata = {
  title: { default: "Admin panel", template: "%s · Karnegi Klub admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#063a5a" };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az">
      <body className="adm">{children}</body>
    </html>
  );
}
