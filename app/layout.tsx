import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "Deutsch Lernen",
  description: "Master German from basics to fluency",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className="h-full">
      <body className="h-full flex">
        <Navigation />
        <main className="flex-1 overflow-y-auto bg-slate-950 min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
