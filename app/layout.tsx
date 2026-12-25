
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

import Header from "../components/Header";
import Footer from "../components/Footer";
import PresencaAGROINOVA from "@/components/PresencaAGROINOVA";

export const metadata: Metadata = {
  metadataBase: new URL("https://agroinova-angola-f83i.vercel.app"),
  title: "AGROINOVA ANGOLA",
  description:
    "Plataforma Nacional de InvestigaÃ§Ã£o, Conhecimento e InovaÃ§Ã£o AgropecuÃ¡ria de Angola.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="pt">
      <body>
        <PresencaAGROINOVA />
        <Header />

        <main>
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}

