import type { Metadata } from "next";
import DialogPage from "@/components/DialogPage";
import { LINKS } from "@/lib/content";

export const metadata: Metadata = { title: "Contact | Adarsh Alex" };

export default function Page() {
  return (
    <DialogPage
      heading="CONTACT"
      backHref="/"
      links={[
        { label: "EMAIL", href: `mailto:${LINKS.email}` },
        { label: "GITHUB", href: LINKS.github },
        { label: "LINKEDIN", href: LINKS.linkedin },
        { label: "RESUME", href: LINKS.resume },
      ]}
    />
  );
}
