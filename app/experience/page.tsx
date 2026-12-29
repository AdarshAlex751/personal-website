import type { Metadata } from "next";
import ListPage from "@/components/ListPage";
import { EXPERIENCE } from "@/lib/content";

export const metadata: Metadata = { title: "Experience | Adarsh Alex" };

const items = [
  ...EXPERIENCE.map((e) => ({ href: `/experience/${e.slug}`, title: `${e.title}, ${e.org?.split(" · ")[0]}`, blurb: e.blurb })),
  { href: "/experience/build-umass", title: "Software Developer, BUILD UMass", blurb: "A platform that connects nonprofits with volunteers who have technical skills." },
];

export default function Page() {
  return <ListPage heading="EXPERIENCE" backHref="/" items={items} />;
}
