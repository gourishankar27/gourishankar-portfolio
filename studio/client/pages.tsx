import { createRoot } from "react-dom/client";
import { Appearance } from "@/components/Appearance";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "@/app/review.css";
import Work from "@/app/work/[role]/page";
import Home from "@/app/page";
import About from "@/app/about/page";
import Education from "@/app/education-skills/page";
import Experience from "@/app/experience/page";
import Projects from "@/app/projects/page";
import Project from "@/app/projects/[id]/page";
import Achievements from "@/app/achievements/page";
import Publications from "@/app/publications/page";
import Journal from "@/app/journal/page";
import Article from "@/app/articles/[slug]/page";
import { articles } from "@/content/articles";
export async function render() {
  const p = location.pathname,
    s = p.split("/")[2],
    query = Object.fromEntries(new URLSearchParams(location.search));
  const root = createRoot(document.getElementById("root")!);
  const body = p.startsWith("/work/") ? (
    await Work({ params: Promise.resolve({ role: s }) })
  ) : p === "/about" ? (
    await About({ searchParams: Promise.resolve(query) })
  ) : p === "/education-skills" ? (
    <Education />
  ) : p === "/experience" ? (
    <Experience />
  ) : p === "/achievements" ? (
    <Achievements />
  ) : p === "/publications" ? (
    <Publications />
  ) : p === "/projects" ? (
    await Projects()
  ) : p === "/journal" ? (
    <Journal />
  ) : p.startsWith("/projects/") ? (
    await Project({ params: Promise.resolve({ id: s }) })
  ) : p.startsWith("/articles/") ? (
    await Article({ params: Promise.resolve({ slug: s }) })
  ) : (
    <Home />
  );
  root.render(
    <>
      <Appearance />
      <Header
        notes={articles.map((a) => ({
          id: a.slug,
          label: a.title,
          terms: a.topics,
          answer: a.summary,
          source: "/articles/" + a.slug,
        }))}
      />
      <main id="main">{body}</main>
      <Footer />
    </>,
  );
  setTimeout(
    () => document.getElementById(location.hash.slice(1))?.scrollIntoView(),
    180,
  );
}
