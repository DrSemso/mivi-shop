import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "Mivi admin", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#f6f1e9" };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
