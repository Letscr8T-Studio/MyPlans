import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "MyPlans", short_name: "MyPlans", description: "Plan your year, take weekly steps and check in each day.", start_url: "/today", scope: "/", display: "standalone",
    background_color: "#ffdce8", theme_color: "#ffdce8", categories: ["productivity", "lifestyle"],
    // "?v=2": a new address makes phones fetch the new tick icon instead of keeping the old one.
    icons: [{ src: "/icon-192.png?v=2", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png?v=2", sizes: "512x512", type: "image/png" }, { src: "/icon-mask.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" }],
    shortcuts: [{ name: "Check in today", url: "/today" }, { name: "This week", url: "/week" }],
  };
}
