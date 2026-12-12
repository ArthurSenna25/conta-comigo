import type { MetadataRoute } from "next";

const SITE_URL = "https://conta-comigo-tau.vercel.app";
const PAGINAS_PUBLICAS = ["/", "/legal/privacidade", "/legal/termos", "/avaliacao-ia", "/contato"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGINAS_PUBLICAS.map((caminho) => ({ url: `${SITE_URL}${caminho}` }));
}
