import type { Metadata, Viewport } from "next";
import { Sora } from "next/font/google";
import PwaRegister from "../components/PwaRegister";
import "./globals.css";

const sora = Sora({ subsets: ["latin"] });

const description =
  "Chat with Zinttech AI, or build an AI assistant for your business and put it on your website.";

export const metadata: Metadata = {
  title: "Zinttech AI",
  description,
  applicationName: "Zinttech AI",
  appleWebApp: { capable: true, title: "Zinttech AI", statusBarStyle: "default" },
  openGraph: {
    title: "Zinttech AI",
    description,
    siteName: "Zinttech AI",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f0508",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={sora.className}>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}