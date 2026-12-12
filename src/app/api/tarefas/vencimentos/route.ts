// APRESENTAÇÃO — rodada diária do aviso de vencimento (feature 012: RF-121, RN-123; ADR-17) e dos avisos que vendem (feature 034: RF-354).
// O agendador da Vercel chama este endereço uma vez por dia (`crons` em vercel.json), com o CRON_SECRET no cabeçalho.

import { NextResponse } from "next/server"
import { container } from "@/infrastructure/container"
import { autorizadoPeloAgendador } from "@/lib/agendador"

export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function GET(request: Request) {
  // RN-123: sem o segredo do agendador, ninguém dispara envio de e-mail por aqui.
  if (!autorizadoPeloAgendador(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  let resumo: Record<string, unknown> | null = null
  try {
    resumo = { ...(await container().avisarVencimentos.executar()) }
    console.log("[aviso de vencimento] rodada", JSON.stringify(resumo))
  } catch (erro) {
    console.error("[aviso de vencimento] a rodada falhou", erro)
  }
  // Feature 034 (RF-354): separada, para a falha de uma rodada não parar a outra.
  let vendem: Record<string, unknown> | null = null
  try {
    vendem = { ...(await container().avisosQueVendem.executar()) }
    console.log("[avisos que vendem] rodada", JSON.stringify(vendem))
  } catch (erro) {
    console.error("[avisos que vendem] a rodada falhou", erro)
  }
  if (!resumo && !vendem) return NextResponse.json({ ok: false }, { status: 500 })
  return NextResponse.json({ ok: Boolean(resumo && vendem), ...(resumo ?? {}), avisosQueVendem: vendem })
}
