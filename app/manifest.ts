import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zinttech AI",
    short_name: "Zinttech AI",
    description:
      "Chat with Zinttech AI, or build an AI assistant for your business and put it on your website.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0f0508",
    theme_color: "#0f0508",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}