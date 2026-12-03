import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/src/components/ThemeProvider";

export const metadata: Metadata = {
  title: "atelier.os — Business workspace",
  description: "A local-first booking and client management workspace.",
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
