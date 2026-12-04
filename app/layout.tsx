import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/src/components/ThemeProvider";

export const metadata: Metadata = {
  metadataBase: new URL("https://my-app-orpin-mu-89.vercel.app"),
  title: {
    default: "atelier.os | Booking and client management",
    template: "%s | atelier.os",
  },
  description: "Manage appointments, client records, and services in one local-first workspace.",
  applicationName: "atelier.os",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "atelier.os",
    title: "atelier.os | Booking and client management",
    description: "Manage appointments, client records, and services in one local-first workspace.",
  },
  twitter: {
    card: "summary_large_image",
    title: "atelier.os | Booking and client management",
    description: "Manage appointments, client records, and services in one local-first workspace.",
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "any" }],
    apple: "/brand/apple-touch-icon.png",
  },
};
export const viewport: Viewport = { themeColor: "#f4f7f5" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full"><ThemeProvider>{children}</ThemeProvider></body>
    </html>
  );
}
