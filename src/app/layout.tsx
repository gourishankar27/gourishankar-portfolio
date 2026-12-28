import pages from "@/snapshot/seo.json";
import { Appearance } from "@/components/Appearance";
import { articles } from "@/content/articles";
import type { Metadata } from "next";
import "./globals.css";
import "./proof.css";
import "./review.css";
import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { absoluteUrl, siteConfig } from "@/lib/seo";

const home = pages.find((x) => x.path === "/")!;
export const metadata: Metadata = {
  robots:
    process.env.PUBLIC_BETA === "1" ||
    !home.index ||
    process.env.NODE_ENV === "development" ||
    process.env.PRIVATE_REVIEW === "1"
      ? { index: false, follow: false }
      : undefined,
  metadataBase: new URL(siteConfig.url),
  title: {
    default: home.title,
    template: "%s | " + siteConfig.name,
  },
  description: home.description,
  keywords: [
    "AI Engineer",
    "Applied AI",
    "Robotics Software Engineer",
    "Autonomous Systems",
    "Self-Hosted LLMs",
    "Retrieval-Augmented Generation",
    "ROS 2",
    "C++",
    "Python",
    "Computer Vision",
    "Motion Planning",
    "FastAPI",
    "Software Engineering",
  ],
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/feed.xml" },
  },
  openGraph: {
    type: "website",
    url: siteConfig.url,
    title: home.socialTitle || home.title,
    description: home.socialDescription || home.description,
    siteName: siteConfig.name,
    images: [
      {
        url: home.image || absoluteUrl("/share/home.jpg"),
        width: 1200,
        height: 630,
        alt: "Portfolio preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: home.socialTitle || home.title,
    description: home.socialDescription || home.description,
    images: [home.image || absoluteUrl("/share/home.jpg")],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Prevent theme “flash” by applying the persisted user preference as early as possible.
  // If no preference is stored, Night Sky is the default.
  const themeInitScript = `(() => {
    try {
      const stored = localStorage.getItem('theme');
      if (stored === 'light' || stored === 'dark') {
        document.documentElement.setAttribute('data-theme', stored);
      }
    } catch (e) {
      // no-op
    }
  })();`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": absoluteUrl("/#person"),
        name: siteConfig.name,
        url: siteConfig.url,
        jobTitle: siteConfig.role,
        affiliation: {
          "@type": "Organization",
          name: siteConfig.organization,
        },
        email: siteConfig.email,
        // telephone: siteConfig.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Tempe",
          addressRegion: "AZ",
          addressCountry: "US",
        },
        sameAs: [siteConfig.socials.github, siteConfig.socials.linkedin],
      },
      {
        "@type": "WebSite",
        "@id": absoluteUrl("/#website"),
        name: siteConfig.title,
        url: siteConfig.url,
        publisher: {
          "@id": absoluteUrl("/#person"),
        },
        potentialAction: {
          "@type": "SearchAction",
          target: absoluteUrl("/projects?q={search_term_string}"),
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {["man", "bold", "mono"].map((font) => (
          <link
            key={font}
            rel="preload"
            href={"/fonts/" + font + ".ttf"}
            as="font"
            type="font/ttf"
            crossOrigin="anonymous"
          />
        ))}
      </head>
      <body className="antialiased">
        <Appearance />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c"),
          }}
        />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <noscript>
          <style>
            {
              ".controls button,.controls .range,.controls fieldset,.tools,.foot button,.filters{display:none!important}"
            }
          </style>
        </noscript>
        <Header
          notes={articles.map((a) => ({
            id: a.slug,
            label: a.title,
            answer: a.summary,
            terms: [
              a.title.toLowerCase(),
              ...a.topics.map((t) => t.toLowerCase()),
            ],
            source: "/articles/" + a.slug,
          }))}
        />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
