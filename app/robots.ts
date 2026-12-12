import type { MetadataRoute } from "next";

const SITE_URL = "https://conta-comigo-tau.vercel.app";

// Só rotas autenticadas e /api ficam fora. Rastreadores de IA seguem a regra geral (permitidos).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/painel",
          "/adicionar",
          "/conferir",
          "/lancamentos",
          "/chat",
          "/perfil",
          "/onboarding",
          "/consentimento",
          "/entrar",
          "/cadastrar",
          "/dev",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
