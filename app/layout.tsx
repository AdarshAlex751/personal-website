import type { Metadata } from "next";
import { Press_Start_2P } from "next/font/google";
import "./globals.css";

const press = Press_Start_2P({
  variable: "--font-press",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Adarsh Alex",
  description: "Portfolio of Adarsh Alex, in pixels.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${press.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
