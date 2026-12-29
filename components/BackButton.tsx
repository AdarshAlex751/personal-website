"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** FireRed-style "B: BACK". The B key and Escape also go back. */
export default function BackButton({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key.toLowerCase() === "b") router.push(href);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [href, router]);
  return (
    <Link href={href} className="pixel-btn absolute right-5 top-5 z-20 sm:right-8 sm:top-7">
      <span aria-hidden>◀</span> B: BACK
    </Link>
  );
}
