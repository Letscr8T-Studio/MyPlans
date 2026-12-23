import type { Metadata, Viewport } from "next";
import "@fontsource-variable/gabarito";
import "@fontsource-variable/figtree";
import "./globals.css";
import { Provider } from "@/components/Provider";

const about = "A calm planner for your year. Pick three things, take small weekly steps, and check in for a minute a day. Free.";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "MyPlans: make 2027 the year you follow through", template: "%s | MyPlans" },
  description: about,
  openGraph: { title: "MyPlans: make 2027 the year you follow through", description: about, siteName: "MyPlans", images: ["/share.png"] },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "MyPlans", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffdce8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><Provider>{children}</Provider></body></html>;
}
