import { SessionSync } from "@/features/auth/components/SessionSync";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { createMetadata } from "@/lib/seo/metadata";
import {
  JsonLd,
  getOrganizationSchema,
  getSoftwareApplicationSchema,
} from "@/lib/seo/json-ld";
import "./globals.css";

const display = localFont({
  src: [
    { path: "./fonts/InstrumentSerif-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/InstrumentSerif-Italic.ttf", weight: "400", style: "italic" },
  ],
  variable: "--type-display",
  display: "swap",
});

const sans = localFont({
  src: "./fonts/DM-Sans.ttf",
  weight: "100 1000",
  variable: "--type-sans",
  display: "swap",
});

export const metadata: Metadata = createMetadata({
  title: "", // Uses siteConfig.defaultTitle
  description: "", // Uses siteConfig.defaultDescription
  path: "/",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>
        <JsonLd schema={getOrganizationSchema()} />
        <JsonLd schema={getSoftwareApplicationSchema()} />
        <SessionSync />
        {children}
        <Analytics />
      </body>
    </html>
  );
}

