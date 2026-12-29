import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import DetailPage from "@/components/DetailPage";
import { EXPERIENCE } from "@/lib/content";

export function generateStaticParams() {
  return EXPERIENCE.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = EXPERIENCE.find((p) => p.slug === slug);
  return { title: e ? `${e.title}, ${e.org} | Adarsh Alex` : "Experience" };
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-[#0b0618]" />}>
      <Entry params={params} />
    </Suspense>
  );
}

async function Entry({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = EXPERIENCE.find((p) => p.slug === slug);
  if (!entry) notFound();
  return <DetailPage entry={entry} backHref="/experience" />;
}
