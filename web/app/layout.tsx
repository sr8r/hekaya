import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Readex_Pro } from "next/font/google";
import "./globals.css";

const body = IBM_Plex_Sans_Arabic({ variable: "--font-body", subsets: ["arabic", "latin"], weight: ["400", "500", "600"] });
const display = Readex_Pro({ variable: "--font-display", subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"] });

const title = "حكاية | قبل اي حكاية";
const description = "الدكتور يحكي الكشف بالعامية، والفورم تتملي لوحدها وهو يراجعها. نسخة تجريبية.";

// Link previews (WhatsApp, Facebook, X…) need absolute image URLs. On Vercel the production
// domain is picked up automatically; NEXT_PUBLIC_SITE_URL overrides it (e.g. a custom domain).
const site =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

// The share image itself is app/opengraph-image.jpg (+ twitter-image.jpg), a shot of the hero.
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description,
  openGraph: { title, description, type: "website", locale: "ar_EG", siteName: "حكاية" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#ece9e3" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${body.variable} ${display.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
