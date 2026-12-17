import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import { getSettings } from "@/lib/db";
import { absoluteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const siteUrl = absoluteUrl("/");
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.metaTitle,
      template: "%s | Sandeep Sanitary"
    },
    description: settings.metaDescription,
    keywords: [
      "Sandeep Sanitary Hazaribagh",
      "Sanitary Shop Ichak More",
      "Sanitaryware Shop Hazaribagh",
      "Bathroom Fittings Hazaribagh",
      "Plumbing Materials Hazaribagh"
    ],
    authors: [{ name: settings.businessName }],
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: settings.businessName,
      title: settings.metaTitle,
      description: settings.metaDescription,
      url: absoluteUrl("/"),
      images: [{ url: "/images/owner/shop-exterior.jpg", width: 1536, height: 1024, alt: "Sandeep Sanitary storefront at Ichak More, Hazaribagh" }]
    },
    twitter: {
      card: "summary_large_image",
      title: settings.metaTitle,
      description: settings.metaDescription,
      images: ["/images/owner/shop-exterior.jpg"]
    },
    robots: { index: true, follow: true }
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1f3a"
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings();
  const localBusinessData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: settings.businessName,
    description: settings.metaDescription,
    telephone: `+91${settings.phone}`,
    email: settings.email || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.landmark,
      addressLocality: "Hazaribagh",
      addressRegion: "Jharkhand",
      addressCountry: "IN"
    },
    openingHours: "Mo-Su 08:00-21:00",
    url: absoluteUrl("/"),
    sameAs: [settings.mapsUrl]
  };

  return (
    <html lang="en">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessData) }}
        />
      </body>
    </html>
  );
}
