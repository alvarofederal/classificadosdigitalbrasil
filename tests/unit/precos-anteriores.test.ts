// Feature 026: preços anteriores riscados (RF-270 a RF-273, RN-270 a RN-274; ADR-27). Dados inventados.
import { describe, expect, it } from "vitest"
import { EditarAnuncioUseCase } from "@/application/use-cases/anuncios/gerenciar-anuncios"
import { ESTILO_PADRAO } from "@/domain/anuncio/anuncio"
import { MAXIMO_DE_PRECOS_ANTERIORES, precosDepoisDaTroca, precosRiscados, ultimoPrecoRiscado } from "@/domain/anuncio/precos-anteriores"
import { precosDoBanco, precosParaOBanco } from "@/infrastructure/prisma/mapeadores"
import { caderno, localidades } from "../fakes"

const DIA = 86_400_000
const conteudo = {
  categoriaId: "cat-veiculos",
  uf: "DF",
  cidadeCodigo: 5300108,
  titulo: "Vendo bicicleta aro 29",
  texto: "Quadro de alumínio, 21 marchas, revisada.",
  estilo: ESTILO_PADRAO,
}

describe("Troca de preço (RF-270, RN-270 a RN-272)", () => {
  it("guarda o preço que sai quando o anúncio está no ar", () => {
    expect(precosDepoisDaTroca([], 30_000, 25_000, true)).toEqual([30_000])
  })

  it("RN-270: com o anúncio fora do ar, nada é guardado", () => {
    expect(precosDepoisDaTroca([30_000], 25_000, 20_000, false)).toEqual([30_000])
  })

  it("RN-271: pôr, tirar ou repetir o preço não é troca", () => {
    expect(precosDepoisDaTroca([], null, 25_000, true)).toEqual([])
    expect(precosDepoisDaTroca([], 25_000, null, true)).toEqual([])
    expect(precosDepoisDaTroca([30_000], 25_000, 25_000, true)).toEqual([30_000])
  })

  it("RN-272: guarda no máximo 3; o quarto empurra o mais antigo para fora", () => {
    expect(MAXIMO_DE_PRECOS_ANTERIORES).toBe(3)
    expect(precosDepoisDaTroca([40_000, 35_000, 30_000], 25_000, 20_000, true)).toEqual([35_000, 30_000, 25_000])
  })
})

describe("O que aparece riscado (RF-271, RF-272, RN-273, RN-274)", () => {
  it("a sequência do critério de aceite: 300, 250, 280 e 200", () => {
    let anteriores: number[] = []
    let atual = 30_000
    for (const novo of [25_000, 28_000, 20_000]) {
      anteriores = precosDepoisDaTroca(anteriores, atual, novo, true)
      atual = novo
      if (novo === 25_000) expect(precosRiscados(anteriores, atual)).toEqual([30_000])
      // O preço subiu: o 250, menor que o atual, some.
      if (novo === 28_000) expect(precosRiscados(anteriores, atual)).toEqual([30_000])
    }
    expect(precosRiscados(anteriores, atual)).toEqual([30_000, 25_000, 28_000])
    expect(ultimoPrecoRiscado(anteriores, atual)).toBe(28_000)
  })

  it("RN-273: um mesmo valor aparece uma vez só, na vez mais recente", () => {
    expect(precosRiscados([30_000, 25_000, 30_000], 20_000)).toEqual([25_000, 30_000])
  })

  it("RN-274: sem preço atual, ou sem histórico, nada aparece", () => {
    expect(precosRiscados([30_000], null)).toEqual([])
    expect(precosRiscados(undefined, 20_000)).toEqual([])
    expect(ultimoPrecoRiscado([10_000], 20_000)).toBeNull()
  })
})

describe("Edição do anúncio (RF-270)", () => {
  function montar() {
    const c = caderno()
    return { ...c, editar: new EditarAnuncioUseCase(c.anuncios, c.categorias, localidades, c.relogio) }
  }

  async function anuncio(t: ReturnType<typeof montar>, noAr: boolean) {
    return t.anuncios.inserir({
      ...conteudo,
      precoCentavos: 30_000,
      codigo: noAr ? "NOAR01" : "FORA01",
      usuarioId: "dono",
      situacao: noAr ? "PUBLICADO" : "AGUARDANDO_PAGAMENTO",
      planoCodigo: "SIMPLES",
      prioridade: 0,
      publicadoEm: noAr ? t.relogio.agora() : null,
      expiraEm: noAr ? new Date(t.relogio.agora().getTime() + 7 * DIA) : null,
    })
  }

  const dono = { usuarioId: "dono", perfil: "ANUNCIANTE" as const }

  it("baixar o preço com o anúncio no ar guarda o anterior, na mesma gravação", async () => {
    const t = montar()
    const id = await anuncio(t, true)
    expect((await t.editar.executar(dono, id, { ...conteudo, precoCentavos: 25_000 })).ok).toBe(true)
    expect(await t.anuncios.buscarPorId(id)).toMatchObject({ precoCentavos: 25_000, precosAnteriores: [30_000] })
  })

  it("RN-270: com o anúncio aguardando pagamento, o preço muda e nada fica guardado", async () => {
    const t = montar()
    const id = await anuncio(t, false)
    expect((await t.editar.executar(dono, id, { ...conteudo, precoCentavos: 25_000 })).ok).toBe(true)
    expect(await t.anuncios.buscarPorId(id)).toMatchObject({ precoCentavos: 25_000, precosAnteriores: [] })
  })

  it("RN-270: depois de vencer, a troca não conta", async () => {
    const t = montar()
    const id = await anuncio(t, true)
    t.relogio.avancarDias(8)
    await t.editar.executar(dono, id, { ...conteudo, precoCentavos: 25_000 })
    expect((await t.anuncios.buscarPorId(id))!.precosAnteriores).toEqual([])
  })
})

describe("Gravação no banco (ADR-27)", () => {
  it("até 3 valores em centavos separados por vírgula; vazio vira nulo", () => {
    expect(precosParaOBanco([30_000, 25_000])).toBe("30000,25000")
    expect(precosParaOBanco([])).toBeNull()
    expect(precosDoBanco("30000,25000")).toEqual([30_000, 25_000])
    expect(precosDoBanco(null)).toEqual([])
  })

  it("sem o campo no registro, a coluna não é tocada; valor estranho no banco é ignorado", () => {
    expect(precosParaOBanco(undefined)).toBeUndefined()
    expect(precosDoBanco("30000,abc,-5,25000")).toEqual([30_000, 25_000])
  })
})
