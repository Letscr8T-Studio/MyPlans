import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "MyPlans", short_name: "MyPlans", description: "Plan your year, take weekly steps and check in each day.", start_url: "/today", scope: "/", display: "standalone",
    background_color: "#ffdce8", theme_color: "#ffdce8", categories: ["productivity", "lifestyle"],
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-mask.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
    shortcuts: [{ name: "Check in today", url: "/today" }, { name: "This week", url: "/week" }],
  };
}
