import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Readex_Pro } from "next/font/google";
import "./globals.css";

const body = IBM_Plex_Sans_Arabic({ variable: "--font-body", subsets: ["arabic", "latin"], weight: ["400", "500", "600"] });
const display = Readex_Pro({ variable: "--font-display", subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "حكاية | قبل اي حكاية",
  description: "الدكتور يحكي الكشف بالعامية، والفورم تتملي لوحدها وهو يراجعها. نسخة تجريبية.",
};

export const viewport: Viewport = { themeColor: "#ece9e3" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${body.variable} ${display.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
