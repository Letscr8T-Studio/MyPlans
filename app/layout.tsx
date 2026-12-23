import type { Metadata, Viewport } from "next";
import "@fontsource-variable/gabarito";
import "@fontsource-variable/figtree";
import "@fontsource-variable/newsreader";
import "./globals.css";
import { Provider } from "@/components/Provider";

const about = "Choose three things that matter, take one small step a week, and check in for a minute a day. Free, no sign-up to start.";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "MyPlans: make 2027 the year you follow through", template: "%s | MyPlans" },
  description: about,
  openGraph: { title: "MyPlans: make 2027 the year you follow through", description: about, siteName: "MyPlans", images: [{ url: "/share.png?v=2", width: 1200, height: 630, alt: "MyPlans: make 2027 the year you follow through" }] },
  twitter: { card: "summary_large_image", images: ["/share.png?v=2"] },
  appleWebApp: { capable: true, title: "MyPlans", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png?v=2", apple: "/apple-icon.png?v=2" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f5f1e9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><Provider>{children}</Provider></body></html>;
}
