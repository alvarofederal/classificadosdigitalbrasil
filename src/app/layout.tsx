import type { Metadata, Viewport } from "next"
import { Anton, Oswald, PT_Serif } from "next/font/google"
import { Toaster } from "sonner"
import { AvisoDeVisitaDoSite } from "@/components/visitas/aviso-de-visita-do-site"
import { NOME_DO_SITE, urlDoSite } from "@/lib/site"
import "./globals.css"

const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] })
const oswald = Oswald({ variable: "--font-oswald", weight: ["400", "500", "600", "700"], subsets: ["latin"] })
const ptSerif = PT_Serif({ variable: "--font-pt-serif", weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"] })

const DESCRICAO = "Classificados por cidade, no formato do caderno de jornal. Anuncie por R$ 1,00 a semana."

export const metadata: Metadata = {
  metadataBase: new URL(urlDoSite()),
  title: { default: NOME_DO_SITE, template: `%s | ${NOME_DO_SITE}` },
  description: DESCRICAO,
  openGraph: { type: "website", locale: "pt_BR", siteName: NOME_DO_SITE, title: NOME_DO_SITE, description: DESCRICAO },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // As variáveis das fontes ficam em <html>: é onde o tema (:root) resolve --font-manchete, --font-titulo e --font-texto.
    <html lang="pt-BR" className={`${anton.variable} ${oswald.variable} ${ptSerif.variable}`}>
      <body className="min-h-dvh">
        {children}
        {/* Feature 033 (RF-340): conta as páginas vistas do site, menos o Painel. */}
        <AvisoDeVisitaDoSite />
        <Toaster position="top-center" closeButton toastOptions={{ style: { borderRadius: 0, border: "1px solid #111111", fontFamily: "var(--font-texto)" } }} />
      </body>
    </html>
  )
}
