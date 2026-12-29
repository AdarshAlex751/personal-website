import type { Metadata } from "next";
import ListPage from "@/components/ListPage";
import { PROJECTS } from "@/lib/content";

export const metadata: Metadata = { title: "Projects | Adarsh Alex" };

export default function Page() {
  return (
    <ListPage
      heading="PROJECTS"
      backHref="/"
      items={PROJECTS.map((p) => ({ href: `/projects/${p.slug}`, title: p.title, blurb: p.blurb }))}
    />
  );
}
