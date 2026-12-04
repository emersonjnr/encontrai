import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { siteUrl } from "@/lib/format";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "encontrAI · Aproveite o verão na Baixada",
    template: "%s · encontrAI",
  },
  description:
    "Os melhores points, festas e eventos de Santos, São Vicente, Praia Grande e Guarujá. Veja onde tá bombando agora.",
  applicationName: "encontrAI",
  appleWebApp: { capable: true, title: "encontrAI", statusBarStyle: "default" },
  openGraph: { siteName: "encontrAI", locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#0b6e8a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-3 pb-28">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
