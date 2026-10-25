import type { Metadata } from "next";
import { Inter, Newsreader, JetBrains_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import SiteChrome from "./SiteChrome";

const uiFont = Inter({ subsets: ["latin"], variable: "--font-ui" });
const serifFont = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  style: ["normal", "italic"],
});
const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

function normalizeSiteUrl(input: string) {
  const trimmed = input.trim().replace(/\/+$/, "");
  if (!trimmed) return trimmed;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const siteUrl =
  rawSiteUrl && !rawSiteUrl.includes("abdullahshahbaz.com")
    ? normalizeSiteUrl(rawSiteUrl)
    : process.env.VERCEL_URL &&
        !process.env.VERCEL_URL.includes("abdullahshahbaz.com")
      ? `https://${process.env.VERCEL_URL}`
      : "https://www.theoryofintelligence.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Theory of Intelligence • First-Principles AI & STEM Education",
    template: "%s | Theory of Intelligence",
  },
  description:
    "Master artificial intelligence, deep learning, and STEM from continuous physics and first principles. 33+ interactive WebGL labs, multivariable derivations, pure Python autograd, and board STEM foundations.",
  keywords: [
    "Artificial Intelligence",
    "Machine Learning from First Principles",
    "Deep Learning Derivations",
    "Physics of AI",
    "Self-Attention Mechanism",
    "Backpropagation Chain Rule",
    "PyTorch Autograd from Scratch",
    "Matrix Eigenvalues",
    "KV Cache VRAM Math",
    "Interactive AI Labs",
    "STEM Academy FBISE",
    "Class 11 Physics Numericals",
    "Class 9 Mathematics",
    "FSc Physics Derivations",
    "TOI AI Workstation",
  ],
  authors: [
    { name: "Abdullah Shahbaz", url: "https://github.com/abdullah-shahbaz" },
  ],
  creator: "Abdullah Shahbaz",
  publisher: "Theory of Intelligence",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Theory of Intelligence",
    title: "Theory of Intelligence • First-Principles AI & STEM Education",
    description:
      "Master machine learning, deep learning, and STEM from continuous physics and first principles. 33+ interactive WebGL simulations, derivations, and board foundations.",
    images: [
      {
        url: "/apple-icon.png",
        width: 1200,
        height: 630,
        alt: "Theory of Intelligence Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Theory of Intelligence • First-Principles AI & STEM Education",
    description:
      "Master machine learning, deep learning, and STEM from continuous physics and first principles. 33+ interactive WebGL simulations, derivations, and board foundations.",
    creator: "@TheoryOfIntel",
    images: ["/apple-icon.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/apple-icon.png",
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Theory of Intelligence",
        description:
          "Open first-principles education platform bridging continuous physics, applied mathematics, and modern AI foundation models.",
        potentialAction: [
          {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${siteUrl}/?search={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        ],
      },
      {
        "@type": "EducationalOrganization",
        "@id": `${siteUrl}/#organization`,
        name: "Theory of Intelligence",
        url: siteUrl,
        logo: `${siteUrl}/icon.png`,
        founder: {
          "@type": "Person",
          name: "Abdullah Shahbaz",
          jobTitle: "Founder & AI Systems Researcher",
          description:
            "Physics and applied mathematics background, bridging continuous geometry, GPU systems architecture, and first-principles AI education.",
          sameAs: ["https://github.com/abdullah-shahbaz", "https://x.com"],
        },
        sameAs: ["https://github.com/abdullah-shahbaz", "https://x.com"],
      },
    ],
  };

  return (
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body
        className={`${uiFont.variable} ${serifFont.variable} ${monoFont.variable} flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)] antialiased`}
      >
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_#f8fafc_0,_#f1f5f9_40%,_#fff_100%)]" />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
