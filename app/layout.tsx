import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./globals.css";
import BootstrapClient from "@/components/BootstrapClient";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "Ladybird Addons",
    template: "%s | Ladybird Addons",
  },
  description:
    "Community-run marketplace for extensions built for the Ladybird browser. Reviewed in the open, scanned before review.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-bs-theme="light">
      <body className="d-flex flex-column min-vh-100">
        <SiteNav />
        <main className="flex-grow-1">{children}</main>
        <SiteFooter />
        <BootstrapClient />
      </body>
    </html>
  );
}
