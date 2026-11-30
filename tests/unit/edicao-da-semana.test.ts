// Feature 028: Edição da semana (RF-292, RF-293; RN-290 a RN-292, RN-295, RN-296). Dados inventados.
import { describe, expect, it } from "vitest"
import type { AnuncioPublicoDTO, ClassificadosQuery } from "@/application/queries/consultas"
import { MontarEdicaoDaSemanaUseCase } from "@/application/use-cases/publico/edicao-da-semana"
import type { Categoria } from "@/domain/categoria/categoria"
import {
  ANUNCIOS_POR_IMAGEM,
  MAXIMO_NA_EDICAO,
  arquivoDaEdicao,
  edicaoDaSemana,
  emPartes,
  nomeDoArquivoDaEdicao,
  textoDaEdicao,
  tituloDaEdicao,
} from "@/domain/edicao/edicao"
import { RelogioFixo } from "../fakes"

describe("Número e semana da edição (RN-291)", () => {
  it("a nº 1 é a semana de domingo, 8/11/2026; cada domingo, 0h em Brasília, começa a seguinte", () => {
    expect(edicaoDaSemana(new Date("2026-11-08T03:00:00Z")).numero).toBe(1)
    // Sábado, 14/11, 23h59 em Brasília (02h59 de domingo em UTC): ainda a nº 1.
    expect(edicaoDaSemana(new Date("2026-11-15T02:59:59Z")).numero).toBe(1)
    expect(edicaoDaSemana(new Date("2026-11-15T03:00:00Z")).numero).toBe(2)
    // Segunda, 30/11/2026: nº 4, de 29/11 a 05/12.
    const edicao = edicaoDaSemana(new Date("2026-11-30T15:00:00Z"))
    expect(edicao.numero).toBe(4)
    expect(edicao.inicio.toISOString()).toBe("2026-11-29T03:00:00.000Z")
    expect(edicao.fim.toISOString()).toBe("2026-12-06T02:59:59.999Z")
    expect(tituloDaEdicao(edicao)).toBe("Edição nº 4 · 29/11 a 05/12/2026")
  })

  it("antes do primeiro domingo vale a nº 1, e a virada do ano aparece no fim", () => {
    expect(edicaoDaSemana(new Date("2026-11-07T12:00:00Z")).numero).toBe(1)
    expect(tituloDaEdicao(edicaoDaSemana(new Date("2026-12-30T12:00:00Z")))).toBe("Edição nº 8 · 27/12 a 02/01/2027")
  })
})

describe("Partes e arquivos (RN-292)", () => {
  it("até 6 anúncios por imagem para grupos e 8 para o status, divididos por igual; sem anúncio, nenhuma parte", () => {
    const dezenove = Array.from({ length: 19 }, (_, i) => i)
    expect(emPartes(dezenove, ANUNCIOS_POR_IMAGEM.grupo).map((p) => p.length)).toEqual([5, 5, 5, 4])
    expect(emPartes(dezenove, ANUNCIOS_POR_IMAGEM.status).map((p) => p.length)).toEqual([7, 6, 6])
    expect(emPartes(dezenove, ANUNCIOS_POR_IMAGEM.grupo).flat()).toEqual(dezenove)
    expect(emPartes([1, 2, 3, 4, 5, 6], 6)).toEqual([[1, 2, 3, 4, 5, 6]])
    expect(emPartes([1, 2, 3, 4, 5, 6, 7], 6)).toEqual([
      [1, 2, 3, 4],
      [5, 6, 7],
    ])
    expect(emPartes([], 6)).toEqual([])
  })

  it("lê o nome do arquivo pedido e recusa o resto", () => {
    expect(arquivoDaEdicao("grupo-2.png")).toEqual({ formato: "grupo", parte: 2 })
    expect(arquivoDaEdicao("status-10.png")).toEqual({ formato: "status", parte: 10 })
    for (const nome of ["grupo-0.png", "grupo-01.png", "quadrado-1.png", "status-1.jpg", "grupo-100.png", "grupo.png"]) expect(arquivoDaEdicao(nome)).toBeNull()
  })

  it("nome do arquivo baixado sem acento nem espaço", () => {
    expect(nomeDoArquivoDaEdicao({ cidadeSlug: "brasilia", secaoSlug: "veiculos", numero: 4, formato: "grupo", parte: 1 })).toBe("classificados-brasilia-veiculos-edicao-4-grupo-1.png")
    expect(nomeDoArquivoDaEdicao({ cidadeSlug: "são-paulo", secaoSlug: null, numero: 12, formato: "status", parte: 3 })).toBe("classificados-sao-paulo-edicao-12-status-3.png")
  })
})

describe("Texto pronto (RF-293, RN-294)", () => {
  const edicao = edicaoDaSemana(new Date("2026-11-30T15:00:00Z"))
  const secoes = [
    { nome: "Imóveis", total: 3 },
    { nome: "Veículos", total: 5 },
    { nome: "Pet", total: 1 },
    { nome: "Diversos", total: 2 },
    { nome: "Esportes", total: 1 },
    { nome: "Festas e Eventos", total: 1 },
  ]

  it("da cidade: as seções com mais anúncios e o resto contado", () => {
    expect(textoDaEdicao({ cidade: "Brasília/DF", edicao, secao: null, total: 13, secoes, link: "https://exemplo.test/df/brasilia", precoParaAnunciar: "a partir de R$ 1,00 por 7 dias" })).toBe(
      [
        "CLASSIFICADOS DE BRASÍLIA/DF",
        "Edição nº 4 · 29/11 a 05/12/2026",
        "13 anúncios no ar: Veículos (5), Imóveis (3), Diversos (2), Pet (1) e mais 2 seções.",
        "Fotos e contato: https://exemplo.test/df/brasilia",
        "Para anunciar: a partir de R$ 1,00 por 7 dias.",
      ].join("\n"),
    )
  })

  it("da seção, e com poucas seções o texto junta com 'e'", () => {
    expect(textoDaEdicao({ cidade: "Brasília/DF", edicao, secao: "Veículos", total: 1, secoes, link: "https://exemplo.test/df/brasilia/veiculos" })).toBe(
      ["CLASSIFICADOS DE BRASÍLIA/DF · VEÍCULOS", "Edição nº 4 · 29/11 a 05/12/2026", "1 anúncio no ar em Veículos.", "Fotos e contato: https://exemplo.test/df/brasilia/veiculos"].join("\n"),
    )
    expect(textoDaEdicao({ cidade: "Goiânia/GO", edicao, secao: null, total: 4, secoes: secoes.slice(0, 2), link: "l" }).split("\n")[2]).toBe("4 anúncios no ar: Veículos (5) e Imóveis (3).")
  })
})

// ── Caso de uso ──

const CATEGORIAS: Categoria[] = [
  { id: "c-imoveis", nome: "Imóveis", slug: "imoveis", ordem: 1, ativa: true },
  { id: "c-veiculos", nome: "Veículos", slug: "veiculos", ordem: 2, ativa: true },
  { id: "c-pet", nome: "Pet", slug: "pet", ordem: 3, ativa: true },
]

function anuncio(categoria: Categoria, n: number): AnuncioPublicoDTO {
  return {
    id: `${categoria.slug}-${n}`,
    codigo: `${categoria.slug.slice(0, 3).toUpperCase()}${n}`,
    titulo: `${categoria.nome} ${n}`,
    texto: "Texto de exemplo.",
    precoCentavos: 100_00,
    estilo: { moldura: "SIMPLES", estiloTitulo: "NEGRITO", alinhamento: "ESQUERDA", estrelas: false },
    planoCodigo: "SIMPLES" as AnuncioPublicoDTO["planoCodigo"],
    fotos: [],
    uf: "DF",
    cidadeCodigo: 5300108,
    categoriaNome: categoria.nome,
    categoriaSlug: categoria.slug,
    expiraEm: null,
  }
}

/** Caderno inventado: 3 imóveis, 70 veículos, nenhum pet. */
function montar() {
  const noAr: Record<string, AnuncioPublicoDTO[]> = {
    "c-imoveis": Array.from({ length: 3 }, (_, i) => anuncio(CATEGORIAS[0], i + 1)),
    "c-veiculos": Array.from({ length: 70 }, (_, i) => anuncio(CATEGORIAS[1], i + 1)),
  }
  const chamadas: string[] = []
  const classificados: Pick<ClassificadosQuery, "categoriasAtivas" | "contagemPorCategoria" | "primeirosPorSecao" | "anunciosDaCategoria"> = {
    categoriasAtivas: async () => CATEGORIAS,
    contagemPorCategoria: async (cidade) => (cidade === 5300108 ? Object.fromEntries(Object.entries(noAr).map(([id, lista]) => [id, lista.length])) : {}),
    primeirosPorSecao: async ({ categoriaIds, limite }) => {
      chamadas.push(`primeiros:${categoriaIds.join(",")}:${limite}`)
      return Object.fromEntries(categoriaIds.map((id) => [id, (noAr[id] ?? []).slice(0, limite)]))
    },
    anunciosDaCategoria: async ({ categoriaId, porPagina }) => {
      chamadas.push(`secao:${categoriaId}:${porPagina}`)
      const lista = noAr[categoriaId] ?? []
      return { itens: lista.slice(0, porPagina), total: lista.length, pagina: 1, porPagina }
    },
  }
  return { chamadas, montarEdicao: new MontarEdicaoDaSemanaUseCase(classificados, new RelogioFixo(new Date("2026-11-30T15:00:00Z"))) }
}

describe("Montar a edição (RF-292, RN-290, RN-292, RN-295)", () => {
  it("da cidade: as seções com anúncio, na ordem do caderno, até 8 de cada", async () => {
    const t = montar()
    const r = await t.montarEdicao.executar({ cidadeCodigo: 5300108 })
    if (!r.ok) throw new Error(r.mensagem)
    expect(r.valor.edicao.numero).toBe(4)
    expect(r.valor.secao).toBeNull()
    expect(r.valor.secoes.map((s) => [s.slug, s.total])).toEqual([
      ["imoveis", 3],
      ["veiculos", 70],
    ])
    expect(r.valor.total).toBe(73)
    expect(r.valor.anuncios.map((a) => a.categoriaSlug)).toEqual([...Array(3).fill("imoveis"), ...Array(8).fill("veiculos")])
    expect(t.chamadas).toEqual(["primeiros:c-imoveis,c-veiculos:8"])
  })

  it("de uma seção: os anúncios dela, até 60", async () => {
    const t = montar()
    const r = await t.montarEdicao.executar({ cidadeCodigo: 5300108, secaoSlug: "veiculos" })
    if (!r.ok) throw new Error(r.mensagem)
    expect(r.valor.secao?.nome).toBe("Veículos")
    expect(r.valor.total).toBe(70)
    expect(r.valor.anuncios).toHaveLength(MAXIMO_NA_EDICAO)
    expect(r.valor.anuncios[0].codigo).toBe("VEI1")
  })

  it("RN-295: seção sem anúncio sai vazia; seção que não existe é 'não encontrada'", async () => {
    const t = montar()
    const pet = await t.montarEdicao.executar({ cidadeCodigo: 5300108, secaoSlug: "pet" })
    expect(pet.ok && pet.valor.anuncios).toEqual([])
    expect(t.chamadas).toEqual([])
    const nada = await t.montarEdicao.executar({ cidadeCodigo: 5300108, secaoSlug: "naves-espaciais" })
    expect(!nada.ok && nada.codigo).toBe("NAO_ENCONTRADO")
  })

  it("cidade sem anúncio: edição vazia, sem consultar seção nenhuma", async () => {
    const t = montar()
    const r = await t.montarEdicao.executar({ cidadeCodigo: 5208707 })
    expect(r.ok && r.valor).toMatchObject({ total: 0, secoes: [], anuncios: [] })
    expect(t.chamadas).toEqual([])
  })
})
