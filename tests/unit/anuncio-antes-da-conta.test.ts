// Feature 032: anúncio antes da conta (RF-331 a RF-334; RN-330 a RN-335).
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { ConferirRascunhoUseCase, type RascunhoDoAnuncio } from "@/application/use-cases/anuncios/rascunho"
import { ESTILO_PADRAO } from "@/domain/anuncio/anuncio"
import { NOVO_COM_RASCUNHO, codificarRascunho, destinoDoRascunho, enderecoDoNovoAnuncio, lerRascunho } from "@/lib/rascunho"
import { caderno, localidades } from "../fakes"

const BRASILIA = 5300108

const RASCUNHO: RascunhoDoAnuncio = {
  categoriaId: "cat-veiculos",
  uf: "DF",
  cidadeCodigo: BRASILIA,
  titulo: "Vendo Gol 2010",
  texto: "Completo, revisado, IPVA pago.",
  precoCentavos: 2_200_000,
  estilo: ESTILO_PADRAO,
  planoCodigo: "SIMPLES",
  dias: 7,
}

function montar() {
  const c = caderno()
  return { ...c, conferir: new ConferirRascunhoUseCase(c.categorias, localidades, c.planos) }
}

describe("Anúncio antes da conta (feature 032)", () => {
  it("RN-330: confere o anúncio guardado como um anúncio de verdade e devolve o texto arrumado", async () => {
    const t = montar()
    const r = await t.conferir.executar({ ...RASCUNHO, titulo: "  Vendo   Gol 2010 " })
    expect(r.ok && r.valor).toMatchObject({ titulo: "Vendo Gol 2010", planoCodigo: "SIMPLES", dias: 7, cidadeCodigo: BRASILIA })
  })

  it("RN-330: erros no texto, na seção, na cidade, no plano e no período voltam para o editor", async () => {
    const t = montar()
    const r = await t.conferir.executar({ ...RASCUNHO, texto: "curto", categoriaId: "cat-antiga", cidadeCodigo: 999, planoCodigo: "DESTAQUE", dias: 9 })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.campos ?? {}).sort()).toEqual(["categoriaId", "cidadeCodigo", "dias", "planoCodigo", "texto"])
  })

  it("RN-331: conferir não cria anúncio nem cobrança", async () => {
    const t = montar()
    await t.conferir.executar(RASCUNHO)
    expect(t.anuncios.itens.size).toBe(0)
    expect(await t.pagamentos.pendenteDoAnuncio("qualquer")).toBeNull()
  })

  it("RN-332: o anúncio guardado vai e volta do cookie igual, sem nada da pessoa, e cabe com folga", () => {
    const comAcentos = { ...RASCUNHO, titulo: "Á".repeat(40), texto: "ção ".repeat(70), precoCentavos: null }
    const valor = codificarRascunho(comAcentos)
    expect(lerRascunho(valor)).toEqual(comAcentos)
    expect(valor.length).toBeLessThan(2000)
    const dentro = JSON.parse(Buffer.from(valor, "base64url").toString("utf8"))
    expect(Object.keys(dentro).sort()).toEqual(["categoriaId", "cidadeCodigo", "dias", "estilo", "planoCodigo", "precoCentavos", "texto", "titulo", "uf", "v"])
  })

  it("RN-332: cookie vazio, mexido, de outro formato ou com estilo que não existe vira \"nada guardado\"", () => {
    expect(lerRascunho(undefined)).toBeNull()
    expect(lerRascunho("")).toBeNull()
    expect(lerRascunho("isto-nao-e-json")).toBeNull()
    expect(lerRascunho(Buffer.from(JSON.stringify({ v: 2, ...RASCUNHO })).toString("base64url"))).toBeNull()
    expect(lerRascunho(Buffer.from(JSON.stringify({ v: 1, ...RASCUNHO, estilo: { ...ESTILO_PADRAO, moldura: "neon" } })).toString("base64url"))).toBeNull()
    expect(lerRascunho(Buffer.from(JSON.stringify({ v: 1, ...RASCUNHO, texto: "x".repeat(281) })).toString("base64url"))).toBeNull()
    expect(lerRascunho("a".repeat(5000))).toBeNull()
  })

  it("RF-331 e RN-333: sem conta, criar a conta; sem o código, o código; com tudo certo, o Novo anúncio preenchido", () => {
    const voltar = encodeURIComponent(NOVO_COM_RASCUNHO)
    expect(NOVO_COM_RASCUNHO).toBe("/minha-conta/anuncios/novo?rascunho=1")
    expect(destinoDoRascunho(null)).toBe(`/cadastro?rascunho=1&voltar=${voltar}`)
    expect(destinoDoRascunho({ perfil: "ANUNCIANTE", emailConfirmado: false })).toBe(`/confirmar-email?voltar=${voltar}`)
    expect(destinoDoRascunho({ perfil: "ANUNCIANTE", emailConfirmado: true })).toBe(NOVO_COM_RASCUNHO)
    expect(destinoDoRascunho({ perfil: "ADMIN", emailConfirmado: true })).toBe("/painel/anuncios/novo")
  })

  it("RN-333: quem já entrou vai de /anunciar ao Novo anúncio levando cidade, seção e plano", () => {
    expect(enderecoDoNovoAnuncio({})).toBe("/minha-conta/anuncios/novo")
    expect(enderecoDoNovoAnuncio({ uf: "DF", cidade: String(BRASILIA), categoria: "cat-veiculos", plano: "FOTOS" })).toBe(
      `/minha-conta/anuncios/novo?uf=DF&cidade=${BRASILIA}&categoria=cat-veiculos&plano=FOTOS`,
    )
  })

  it("RF-334: as páginas públicas mandam anunciar por /anunciar", () => {
    const publicas = [
      "src/components/jornal/cabecalho.tsx",
      "src/components/jornal/pecas.tsx",
      "src/components/jornal/tabela-de-precos.tsx",
      "src/app/(divulgacao)/como-funciona/page.tsx",
      "src/app/(site)/anuncio/[codigo]/page.tsx",
      "src/app/(site)/[uf]/[cidade]/page.tsx",
      "src/app/(site)/[uf]/[cidade]/[categoria]/page.tsx",
      "src/app/(site)/[uf]/[cidade]/edicao/page.tsx",
    ]
    for (const arquivo of publicas) {
      const fonte = readFileSync(arquivo, "utf8")
      expect(fonte, arquivo).not.toContain("/minha-conta/anuncios/novo")
      expect(fonte, arquivo).toContain("/anunciar")
    }
  })
})
