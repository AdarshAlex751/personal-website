import type { Metadata } from "next";
import DialogPage from "@/components/DialogPage";

export const metadata: Metadata = { title: "About Me | Adarsh Alex" };

export default function Page() {
  return (
    <DialogPage
      heading="ABOUT ME"
      backHref="/"
      text="I'm learning like you learn a new city, by getting lost in it. I take wrong turns, ask people for help, and slowly it starts to make sense. I don't have the whole map yet, but I'm enjoying the walk."
    />
  );
}
