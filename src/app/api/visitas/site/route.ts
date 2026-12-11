// APRESENTAÇÃO — aviso de página vista, mandado pelo navegador em todas as páginas do site (feature 033: RF-340, RN-341).
// Como a rota das visitas de anúncio (feature 013): responde sempre 204 e nunca quebra a página.

import { headers } from "next/headers"
import { container } from "@/infrastructure/container"
import { usuarioAtual } from "@/lib/sessao"
import { dadosDaConexao, vemDoProprioSite } from "@/lib/visitas"

export const dynamic = "force-dynamic"

const SEM_CONTEUDO = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } })

export async function POST(request: Request) {
  try {
    const cabecalhos = await headers()
    // RN-341: só vale vindo de uma página do próprio site.
    if (!vemDoProprioSite(cabecalhos)) return SEM_CONTEUDO()
    const corpo: unknown = await request.json().catch(() => null)
    const caminho = corpo && typeof corpo === "object" && "caminho" in corpo && typeof corpo.caminho === "string" ? corpo.caminho.slice(0, 300) : ""
    if (!caminho.startsWith("/")) return SEM_CONTEUDO()
    const usuario = await usuarioAtual()
    const { ip, navegador } = dadosDaConexao(cabecalhos)
    await container().registrarVisitaDoSite.executar({ caminho, ip, navegador, quemVe: usuario ? { perfil: usuario.perfil } : null })
  } catch (erro) {
    console.error("[visitas do site] falha ao registrar", erro instanceof Error ? erro.message : erro)
  }
  return SEM_CONTEUDO()
}
