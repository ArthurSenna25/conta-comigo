import type { Metadata } from "next";
import { DESCRICAO } from "./(marketing)/seo";
import { figtree, manrope } from "./fonts";
import "./globals.css";

const SITE_URL = "https://conta-comigo-tau.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Conta Comigo · Assistente de papelada para MEI",
  description: DESCRICAO,
  authors: [{ name: "Equipe É os D" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Conta Comigo",
    title: "Conta Comigo · Assistente de papelada para MEI",
    description: DESCRICAO,
  },
  twitter: {
    card: "summary",
    title: "Conta Comigo · Assistente de papelada para MEI",
    description: DESCRICAO,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${figtree.variable} ${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
