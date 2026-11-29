import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "NFTNest | The Premium NFT Marketplace",
  description: "Mint, trade, and collect unique digital assets on the Polygon network with high-density Carbon design and minimal fees.",
  keywords: ["NFT", "Marketplace", "Web3", "Polygon", "Amoy", "Crypto Art", "NFTNest"],
  authors: [{ name: "NFTNest Team" }],
  openGraph: {
    title: "NFTNest | The Premium NFT Marketplace",
    description: "Mint and trade unique digital assets with a next-gen aesthetic.",
    url: "https://nftnest.app", // Fallback URL
    siteName: "NFTNest",
    images: [
      {
        url: "/og-image.png", // Make sure this exists in public or use a generic one
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NFTNest | The Premium NFT Marketplace",
    description: "The next generation of NFT trading on Polygon.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
