"use client";
import { siteConfig } from "@/lib/seo";
export function Footer() {
  return (
    <footer className="wrap foot">
      <span>{siteConfig.name}</span>
      <div>
        <a href={"mailto:" + siteConfig.email}>Email</a>
        <a href={siteConfig.socials.github}>GitHub</a>
        <a href={siteConfig.socials.linkedin}>LinkedIn</a>
        <button
          onClick={() => window.dispatchEvent(new Event("portfolio-search"))}
        >
          Ask about my work
        </button>
        <button
          className="theme"
          onClick={() => {
            const el = document.documentElement;
            el.dataset.theme = el.dataset.theme === "light" ? "dark" : "light";
            try {
              localStorage.setItem("theme", el.dataset.theme);
            } catch {
              /* Private browsing may restrict storage. */
            }
          }}
        >
          <span>Light theme</span>
          <span>Night Sky</span>
        </button>
      </div>
    </footer>
  );
}
