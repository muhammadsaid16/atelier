import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "atelier.os — Business workspace",
    short_name: "atelier.os",
    description: "A local-first booking and client management workspace.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f7f5",
    theme_color: "#f4f7f5",
    icons: [
      { src: "/atelier-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
