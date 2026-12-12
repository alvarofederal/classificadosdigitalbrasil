// Feature 034: avisos que vendem (RF-350 a RF-354; RN-350 a RN-357).
import { describe, expect, it } from "vitest"
import type { AnuncioParado, AnuncioSemPix, AvisosQueVendemRepository, ContaSemAnuncio } from "@/application/ports/avisos"
import { AvisosQueVendemUseCase } from "@/application/use-cases/anuncios/avisos-que-vendem"
import {
  AVISOS_QUE_VENDEM_POR_RODADA,
  diasNoAr,
  janelaDaContaSemAnuncio,
  janelaDoAnuncioParado,
  janelaDoAvisoDoPix,
  montarAvisoDeAnuncioParado,
  montarAvisoDeContaSemAnuncio,
  montarAvisoDePixPendente,
} from "@/domain/anuncio/avisos-que-vendem"
import { montarAvisoDeVencimento } from "@/domain/anuncio/vencimento"
import { CorreioFalso, RelogioFixo, enderecosDeTeste } from "../fakes"

const AGORA = new Date("2026-12-12T12:00:00Z")
const H = 3_600_000
const D = 24 * H
const DONO = { nome: "Maria Souza", email: "maria@exemplo.com.br", ativo: true }

/** As marcas como colunas: uma por anúncio ou conta, gravadas só se ainda não houver (RN-353). */
class AvisosEmMemoria implements AvisosQueVendemRepository {
  semPixs: AnuncioSemPix[] = []
  paradosLista: AnuncioParado[] = []
  contas: ContaSemAnuncio[] = []
  marcasPix = new Set<string>()
  marcasParado = new Map<string, number>()
  marcasConta = new Set<string>()
  pedidos: Record<string, unknown> = {}

  async semPix(criadoDesde: Date, criadoAte: Date, limite: number) {
    this.pedidos.semPix = { criadoDesde, criadoAte, limite }
    return this.semPixs.filter((a) => !this.marcasPix.has(a.id)).slice(0, limite)
  }
  async marcarSemPix(id: string) {
    if (this.marcasPix.has(id)) return false
    this.marcasPix.add(id)
    return true
  }
  async desmarcarSemPix(id: string) {
    this.marcasPix.delete(id)
  }
  async parados(janela: { agora: Date; publicadoAte: Date; semMensagemDesde: Date; expiraDepoisDe: Date }, limite: number) {
    this.pedidos.parados = { ...janela, limite }
    return this.paradosLista.filter((a) => this.marcasParado.get(a.id) !== a.expiraEm.getTime()).slice(0, limite)
  }
  async marcarParado(id: string, expiraEm: Date) {
    if (this.marcasParado.get(id) === expiraEm.getTime()) return false
    this.marcasParado.set(id, expiraEm.getTime())
    return true
  }
  async desmarcarParado(id: string) {
    this.marcasParado.delete(id)
  }
  async contasSemAnuncio(confirmadaDesde: Date, confirmadaAte: Date, limite: number) {
    this.pedidos.contas = { confirmadaDesde, confirmadaAte, limite }
    return this.contas.filter((c) => !this.marcasConta.has(c.id)).slice(0, limite)
  }
  async marcarContaSemAnuncio(id: string) {
    if (this.marcasConta.has(id)) return false
    this.marcasConta.add(id)
    return true
  }
  async desmarcarContaSemAnuncio(id: string) {
    this.marcasConta.delete(id)
  }
}

function montar() {
  const repo = new AvisosEmMemoria()
  const correio = new CorreioFalso()
  return { repo, correio, avisos: new AvisosQueVendemUseCase(repo, correio, new RelogioFixo(AGORA), enderecosDeTeste) }
}

const PIX: AnuncioSemPix = { id: "a1", codigo: "ABC123", titulo: "Gol 2010", dono: DONO }
const PARADO: AnuncioParado = {
  id: "a2",
  codigo: "XYZ789",
  titulo: "Sofá 3 lugares",
  expiraEm: new Date(AGORA.getTime() + 10 * D),
  publicadoEm: new Date(AGORA.getTime() - 6 * D),
  visualizacoes: 42,
  planoCodigo: "SIMPLES",
  dono: DONO,
}
const CONTA: ContaSemAnuncio = { id: "u1", dono: DONO, banco: { simples: 7, fotos: 7 } }

describe("Avisos que vendem (feature 034)", () => {
  it("RN-350 a RN-352: as janelas de cada aviso", () => {
    expect(janelaDoAvisoDoPix(AGORA)).toEqual({ criadoDesde: new Date(AGORA.getTime() - 7 * D), criadoAte: new Date(AGORA.getTime() - 6 * H) })
    expect(janelaDoAnuncioParado(AGORA)).toEqual({
      publicadoAte: new Date(AGORA.getTime() - 5 * D),
      semMensagemDesde: new Date(AGORA.getTime() - 5 * D),
      expiraDepoisDe: new Date(AGORA.getTime() + 36 * H),
    })
    expect(janelaDaContaSemAnuncio(AGORA)).toEqual({ confirmadaDesde: new Date(AGORA.getTime() - 14 * D), confirmadaAte: new Date(AGORA.getTime() - 1 * D) })
    expect(diasNoAr(new Date(AGORA.getTime() - 6.5 * D), AGORA)).toBe(6)
    expect(diasNoAr(new Date(AGORA.getTime() - H), AGORA)).toBe(1)
  })

  it("RF-350 e RN-356: a carta do Pix leva à tela do anúncio, com só o primeiro nome e o aviso de pagar só pelo site", () => {
    const carta = montarAvisoDePixPendente({ dono: DONO, anuncio: PIX, linkDoAnuncio: "https://x/minha-conta/anuncios/a1" })
    expect(carta.assunto).toBe('Seu anúncio "Gol 2010" está pronto: falta o Pix')
    expect(carta.saudacao).toBe("Olá, Maria.")
    expect(carta.botao).toEqual({ rotulo: "Pagar e publicar", url: "https://x/minha-conta/anuncios/a1" })
    expect(carta.observacoes.join(" ")).toContain("não pede Pix por mensagem")
    expect(JSON.stringify(carta)).not.toContain("Souza")
  })

  it("RF-351: a carta do parado traz as visitas e as dicas; \"pôr fotos\" só para quem não tem foto", () => {
    const dados = { dono: DONO, anuncio: { titulo: "Sofá", codigo: "XYZ789", visualizacoes: 42, diasNoAr: 6, temFotos: false }, linkDoAnuncio: "l", linkDaPagina: "p" }
    const sem = montarAvisoDeAnuncioParado(dados)
    expect(sem.paragrafos[0]).toBe('Seu anúncio "Sofá" (código XYZ789) está no caderno há 6 dias e teve 42 visitas, mas não recebeu mensagem nos últimos 5 dias.')
    expect(sem.paragrafos.some((p) => p.startsWith("Baixar o preço"))).toBe(true)
    expect(sem.paragrafos.some((p) => p.startsWith("Pôr fotos"))).toBe(true)
    const com = montarAvisoDeAnuncioParado({ ...dados, anuncio: { ...dados.anuncio, temFotos: true, visualizacoes: 0 } })
    expect(com.paragrafos.some((p) => p.startsWith("Pôr fotos"))).toBe(false)
    expect(com.paragrafos[0]).not.toContain("visita")
  })

  it("RF-352: com dias no banco, a carta diz quantos e que vai ao ar sem pagar; sem dias, só chama para escrever", () => {
    const com = montarAvisoDeContaSemAnuncio({ dono: DONO, banco: { simples: 7, fotos: 0 }, linkDoNovoAnuncio: "n" })
    expect(com.assunto).toBe("Seu anúncio pode ir ao ar sem pagar")
    expect(com.paragrafos).toContain("Você tem 7 dias sem foto no seu banco: o anúncio vai ao ar sem pagar nada.")
    expect(com.botao).toEqual({ rotulo: "Escrever meu anúncio", url: "n" })
    const ambos = montarAvisoDeContaSemAnuncio({ dono: DONO, banco: { simples: 1, fotos: 7 }, linkDoNovoAnuncio: "n" })
    expect(ambos.paragrafos).toContain("Você tem 1 dia sem foto e 7 dias com foto no seu banco: o anúncio vai ao ar sem pagar nada.")
    const sem = montarAvisoDeContaSemAnuncio({ dono: DONO, banco: { simples: 0, fotos: 0 }, linkDoNovoAnuncio: "n" })
    expect(sem.assunto).toBe("Sua conta está pronta: falta o anúncio")
    expect(sem.paragrafos.join(" ")).not.toContain("banco")
  })

  it("RF-353: o aviso de vencimento conta as mensagens junto com as visitas", () => {
    const base = { dono: DONO, agora: AGORA, linkParaRenovar: "r", linkDoAnuncio: "a", linkDoResultado: "f" }
    const anuncio = { codigo: "ABC123", titulo: "Gol", expiraEm: new Date(AGORA.getTime() + 20 * H), visualizacoes: 10 }
    expect(montarAvisoDeVencimento({ ...base, anuncio: { ...anuncio, mensagens: 3 } }).paragrafos[1]).toBe(
      "Até agora ele teve 10 visitas na página do anúncio e 3 mensagens de interessados.",
    )
    expect(montarAvisoDeVencimento({ ...base, anuncio: { ...anuncio, visualizacoes: 0, mensagens: 1 } }).paragrafos[1]).toBe("Até agora ele teve 1 mensagem de interessados.")
    expect(montarAvisoDeVencimento({ ...base, anuncio }).paragrafos[1]).toBe("Até agora ele teve 10 visitas na página do anúncio.")
  })

  it("RF-354 e RN-353: a rodada manda cada aviso uma vez, com os links do site, e uma segunda rodada não repete", async () => {
    const t = montar()
    t.repo.semPixs = [PIX]
    t.repo.paradosLista = [PARADO]
    t.repo.contas = [CONTA]
    const r = await t.avisos.executar()
    expect(r).toMatchObject({ ligado: true, semPix: { enviados: 1 }, parados: { enviados: 1 }, contasSemAnuncio: { enviados: 1 } })
    expect(t.correio.enviadas.map((e) => e.carta.botao?.url)).toEqual([
      "https://classificados.teste/minha-conta/anuncios/a1",
      "https://classificados.teste/minha-conta/anuncios/a2",
      "https://classificados.teste/minha-conta/anuncios/novo",
    ])
    expect(t.correio.enviadas[1].carta.paragrafos[0]).toContain("há 6 dias e teve 42 visitas")
    const segunda = await t.avisos.executar()
    expect(segunda).toMatchObject({ semPix: { enviados: 0 }, parados: { enviados: 0 }, contasSemAnuncio: { enviados: 0 } })
    expect(t.correio.enviadas).toHaveLength(3)
  })

  it("RN-353: o parado pode receber de novo no prazo seguinte, depois de renovar", async () => {
    const t = montar()
    t.repo.paradosLista = [PARADO]
    await t.avisos.executar()
    t.repo.paradosLista = [{ ...PARADO, expiraEm: new Date(PARADO.expiraEm.getTime() + 7 * D) }]
    const r = await t.avisos.executar()
    expect(r.parados.enviados).toBe(1)
  })

  it("RN-353: se o envio falha, a marca sai para tentar na rodada seguinte", async () => {
    const t = montar()
    t.repo.semPixs = [PIX]
    t.correio.falhar = true
    expect((await t.avisos.executar()).semPix).toEqual({ encontrados: 1, enviados: 0, ignorados: 0, falhas: 1 })
    expect(t.repo.marcasPix.size).toBe(0)
    t.correio.falhar = false
    expect((await t.avisos.executar()).semPix.enviados).toBe(1)
  })

  it("RN-354: conta desativada ou e-mail de teste não recebem, e a marca fica", async () => {
    const t = montar()
    t.repo.semPixs = [{ ...PIX, dono: { ...DONO, ativo: false } }]
    t.repo.contas = [{ ...CONTA, dono: { ...DONO, email: "alguem@exemplo.test" } }]
    const r = await t.avisos.executar()
    expect(r.semPix).toMatchObject({ ignorados: 1, enviados: 0 })
    expect(r.contasSemAnuncio).toMatchObject({ ignorados: 1, enviados: 0 })
    expect(t.correio.enviadas).toHaveLength(0)
    expect(t.repo.marcasPix.has("a1")).toBe(true)
    expect(t.repo.marcasConta.has("u1")).toBe(true)
  })

  it("RN-355 e RN-357: no máximo 100 por aviso; sem servidor de e-mail, nada é enviado nem marcado", async () => {
    const t = montar()
    t.repo.semPixs = [PIX]
    await t.avisos.executar()
    expect(t.repo.pedidos.semPix).toMatchObject({ limite: AVISOS_QUE_VENDEM_POR_RODADA })
    expect(AVISOS_QUE_VENDEM_POR_RODADA).toBe(100)
    const d = montar()
    d.correio.ligado = false
    d.repo.semPixs = [PIX]
    expect(await d.avisos.executar()).toMatchObject({ ligado: false, semPix: { encontrados: 0 } })
    expect(d.repo.marcasPix.size).toBe(0)
  })
})
