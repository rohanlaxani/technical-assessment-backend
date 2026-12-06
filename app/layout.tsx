import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "backend-assessment — Headless WordPress & Next.js Platform",
    template: "%s | backend-assessment",
  },
  description:
    "Production-ready Headless WordPress and Next.js App Router platform featuring ISR, on-demand revalidation, custom post types, and draft previews.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isEnabled: isDraftMode } = await draftMode();

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col text-slate-900 selection:bg-teal-100 selection:text-teal-800">
        <Navbar isDraftMode={isDraftMode} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
