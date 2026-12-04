import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "encontrAI · Verão na Baixada",
    short_name: "encontrAI",
    description: "Onde tá bombando agora em Santos, São Vicente, Praia Grande e Guarujá.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff8ef",
    theme_color: "#0b6e8a",
    lang: "pt-BR",
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
