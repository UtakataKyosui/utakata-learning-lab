import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Utakata Learning Lab",
  description: "技術を体系的に学び、実践で確かめる。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ja" className="dark"><body>{children}</body></html>;
}
