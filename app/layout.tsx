import type { Metadata } from "next";
import localFont from "next/font/local";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./globals.css";
import BootstrapClient from "@/components/BootstrapClient";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

const generalSans = localFont({
  src: "./fonts/GeneralSans-Variable.woff2",
  weight: "200 700",
  style: "normal",
  display: "swap",
  variable: "--font-general",
});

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
    <html lang="en" data-bs-theme="light" className={generalSans.variable}>
      <body className="d-flex flex-column min-vh-100">
        <SiteNav />
        <main className="flex-grow-1">{children}</main>
        <SiteFooter />
        <BootstrapClient />
      </body>
    </html>
  );
}
