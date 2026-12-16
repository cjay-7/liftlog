import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "LiftLog",
  description:
    "A training log with stall detection and an AI coach that proposes changes and never applies them.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site">
          <div className="inner">
            <strong>LiftLog</strong>
            <nav aria-label="Main">
              <Link href="/">Lifter</Link>
              <Link href="/coach">Coach</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
