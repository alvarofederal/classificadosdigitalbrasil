// Feature 033: visitas do site no Painel (RF-340 a RF-343; RN-340 a RN-344).
import { describe, expect, it } from "vitest"
import type { RegistroDaVisita, TotaisDoPeriodo, VisitasDoSiteQuery, VisitasDoSiteRepository } from "@/application/ports/visitas"
import { CHAVE_DO_SITE, RegistrarVisitaDoSiteUseCase, ResumoDasVisitasDoSiteUseCase } from "@/application/use-cases/site/visitas-do-site"
import type { Dia } from "@/domain/anuncio/visitas"
import { LIMITE_DE_PAGINAS_POR_PESSOA_NO_DIA, paginaContaComoVisita, periodosDoPainel, serieDoPainel } from "@/domain/site/visitas-do-site"
import { AnonimizadorFalso, RelogioFixo } from "../fakes"

/** Uma linha por dia e pessoa, como a tabela visitas_do_site. */
class VisitasDoSiteEmMemoria implements VisitasDoSiteRepository {
  linhas = new Map<string, number>()
  async registrar(visita: { dia: Dia; chave: string }, limite: number): Promise<RegistroDaVisita> {
    const id = `${visita.dia}|${visita.chave}`
    const atual = this.linhas.get(id)
    if (atual === undefined) {
      this.linhas.set(id, 1)
      return "NOVA"
    }
    if (atual >= limite) return "NO_LIMITE"
    this.linhas.set(id, atual + 1)
    return "REPETIDA"
  }
}

const VISITANTE = { caminho: "/df/brasilia", ip: "200.10.20.30", navegador: "Mozilla/5.0 (Linux; Android 14) Chrome/130", quemVe: null }
// 2026-12-11T15:00Z = 12h em Brasília
const MEIO_DIA = new Date("2026-12-11T15:00:00Z")

function montar({ ligado = true } = {}) {
  const repo = new VisitasDoSiteEmMemoria()
  const anonimizador = new AnonimizadorFalso(ligado)
  return { repo, registrar: new RegistrarVisitaDoSiteUseCase(repo, anonimizador, new RelogioFixo(MEIO_DIA)) }
}

describe("Visitas do site no Painel (feature 033)", () => {
  it("RF-340: todas as páginas contam, menos o Painel", () => {
    for (const caminho of ["/", "/df/brasilia", "/df/brasilia/veiculos", "/anunciar", "/minha-conta", "/painelzinho"]) expect(paginaContaComoVisita(caminho), caminho).toBe(true)
    for (const caminho of ["/painel", "/painel/divulgacao"]) expect(paginaContaComoVisita(caminho), caminho).toBe(false)
  })

  it("RN-340: a mesma pessoa no dia conta uma vez como pessoa e soma as páginas; a chave é a do site, não a de um anúncio", async () => {
    const t = montar()
    expect(await t.registrar.executar(VISITANTE)).toEqual({ contada: true, pessoa: "NOVA" })
    expect(await t.registrar.executar({ ...VISITANTE, caminho: "/df/brasilia/veiculos" })).toEqual({ contada: true, pessoa: "REPETIDA" })
    expect([...t.repo.linhas]).toEqual([[`2026-12-11|${CHAVE_DO_SITE}|200.10.20.30|${VISITANTE.navegador}`, 2]])
  })

  it("RN-341: robôs, o administrador e o Painel não contam; o anunciante logado conta", async () => {
    const t = montar()
    expect(await t.registrar.executar({ ...VISITANTE, navegador: "Googlebot/2.1" })).toEqual({ contada: false, motivo: "ROBO" })
    expect(await t.registrar.executar({ ...VISITANTE, navegador: "WhatsApp/2.23" })).toEqual({ contada: false, motivo: "ROBO" })
    expect(await t.registrar.executar({ ...VISITANTE, quemVe: { perfil: "ADMIN" } })).toEqual({ contada: false, motivo: "ADMIN" })
    expect(await t.registrar.executar({ ...VISITANTE, caminho: "/painel" })).toEqual({ contada: false, motivo: "PAINEL" })
    expect(await t.registrar.executar({ ...VISITANTE, ip: null })).toEqual({ contada: false, motivo: "SEM_IP" })
    expect(t.repo.linhas.size).toBe(0)
    expect((await t.registrar.executar({ ...VISITANTE, quemVe: { perfil: "ANUNCIANTE" } })).contada).toBe(true)
  })

  it("RN-342: cada pessoa soma no máximo 300 páginas por dia", async () => {
    const t = montar()
    for (let i = 0; i < LIMITE_DE_PAGINAS_POR_PESSOA_NO_DIA; i++) await t.registrar.executar(VISITANTE)
    expect(LIMITE_DE_PAGINAS_POR_PESSOA_NO_DIA).toBe(300)
    expect(await t.registrar.executar(VISITANTE)).toEqual({ contada: false, motivo: "NO_LIMITE" })
  })

  it("RN-344: sem o segredo das visitas, nada é contado", async () => {
    const t = montar({ ligado: false })
    expect(await t.registrar.executar(VISITANTE)).toEqual({ contada: false, motivo: "DESLIGADA" })
    expect(t.repo.linhas.size).toBe(0)
  })

  it("RN-343: hoje, últimos 7 e últimos 30 dias terminam hoje, no dia de Brasília", () => {
    expect(periodosDoPainel("2026-12-11")).toEqual({
      hoje: { inicio: "2026-12-11", fim: "2026-12-11" },
      semana: { inicio: "2026-12-05", fim: "2026-12-11" },
      mes: { inicio: "2026-11-12", fim: "2026-12-11" },
    })
    // Virada de mês e de ano.
    expect(periodosDoPainel("2027-01-03").semana).toEqual({ inicio: "2026-12-28", fim: "2027-01-03" })
  })

  it("RF-342: o gráfico tem os 30 dias, de 30 dias atrás até hoje, com zero nos dias sem visita", () => {
    const serie = serieDoPainel([{ dia: "2026-12-10", pessoas: 3, paginas: 8 }], "2026-12-11")
    expect(serie).toHaveLength(30)
    expect(serie[0].dia).toBe("2026-11-12")
    expect(serie.at(-1)).toEqual({ dia: "2026-12-11", visitas: 0, pessoas: 0 })
    expect(serie.at(-2)).toEqual({ dia: "2026-12-10", visitas: 8, pessoas: 3 })
  })

  it("RF-341 a RF-343: o resumo pede os três períodos ao banco e diz desde quando conta", async () => {
    const pedidos: string[] = []
    const consulta: VisitasDoSiteQuery = {
      async totais(inicio, fim): Promise<TotaisDoPeriodo> {
        pedidos.push(`${inicio}..${fim}`)
        return { pessoas: pedidos.length, paginas: pedidos.length * 3, visitasAAnuncios: 1 }
      },
      async porDia() {
        return [{ dia: "2026-12-11", pessoas: 2, paginas: 5 }]
      },
      async primeiroDia() {
        return "2026-12-11"
      },
    }
    // 2026-12-12T01:00Z ainda é dia 11 em Brasília (RN-343).
    const resumo = await new ResumoDasVisitasDoSiteUseCase(consulta, new AnonimizadorFalso(), new RelogioFixo(new Date("2026-12-12T01:00:00Z"))).executar()
    expect(pedidos).toEqual(["2026-12-11..2026-12-11", "2026-12-05..2026-12-11", "2026-11-12..2026-12-11"])
    expect(resumo).toMatchObject({ ligada: true, desde: "2026-12-11", maiorDia: 5, hoje: { pessoas: 1 }, semana: { pessoas: 2 }, mes: { pessoas: 3 } })
    expect(resumo.dias.at(-1)).toEqual({ dia: "2026-12-11", visitas: 5, pessoas: 2 })
  })
})
