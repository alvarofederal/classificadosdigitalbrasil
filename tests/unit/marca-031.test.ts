// Feature 031: mais peças para as redes (RF-320 a RF-325; RN-320, RN-321, RN-322, RN-324).
import { describe, expect, it } from "vitest"
import { enderecoDoQr } from "@/app/marca/desenhos"
import { CATEGORIAS_INICIAIS, slugDaCategoria } from "@/domain/categoria/categoria"
import {
  CARROSSEIS,
  GRUPOS_DA_MARCA,
  PECAS_DA_MARCA,
  SECOES_DIVULGADAS,
  TODAS_AS_PECAS,
  arquivoNoFormato,
  cadernoDaSecao,
  dadosDaMarca,
  paginasDoCarrossel,
  pecaDoArquivo,
  pedidoDaMarca,
  textosProntos,
} from "@/lib/marca"

const SITE = "https://classificadosdigitaisbr.com.br"
const ATIVAS = CATEGORIAS_INICIAIS.map((nome) => ({ nome, slug: slugDaCategoria(nome) }))
const d = dadosDaMarca(SITE, [], ATIVAS)
const tamanho = (arquivo: string) => {
  const p = pecaDoArquivo(arquivo)
  return p ? `${p.largura}x${p.altura}` : null
}

describe("Mais peças para as redes (feature 031)", () => {
  it("RF-320: postagem e status para as seis seções, com o endereço das seções iniciais", () => {
    expect(SECOES_DIVULGADAS.map((s) => s.slug)).toEqual([
      "veiculos",
      "imoveis",
      "servicos-profissionais",
      "empregos-e-formacao-profissional",
      "para-sua-casa",
      "celulares-e-tablets",
    ])
    for (const { slug, nome } of SECOES_DIVULGADAS) {
      expect(CATEGORIAS_INICIAIS as readonly string[]).toContain(nome)
      expect(tamanho(`secao-${slug}.png`)).toBe("1080x1350")
      expect(tamanho(`secao-${slug}-status.png`)).toBe("1080x1920")
    }
  })

  it("RN-320: o QR da seção leva ao caderno da seção em Brasília; seção que saiu leva ao caderno de Brasília", () => {
    expect(enderecoDoQr(pecaDoArquivo("secao-veiculos.png")!, d)).toBe(`${SITE}/df/brasilia/veiculos`)
    const semVeiculos = dadosDaMarca(SITE, [], ATIVAS.filter((s) => s.slug !== "veiculos"))
    expect(cadernoDaSecao(semVeiculos, "veiculos")).toBe(`${SITE}/df/brasilia`)
    expect(enderecoDoQr(pecaDoArquivo("secao-veiculos-status.png")!, semVeiculos)).toBe(`${SITE}/df/brasilia`)
  })

  it("RF-321 e RN-321: o índice lista as seções ativas; sem banco, as iniciais", () => {
    expect(tamanho("secoes-indice.png")).toBe("1080x1350")
    expect(dadosDaMarca(SITE, [], [{ nome: "Veículos", slug: "veiculos" }]).secoes).toEqual([{ nome: "Veículos", slug: "veiculos" }])
    expect(dadosDaMarca(SITE, []).secoes).toHaveLength(CATEGORIAS_INICIAIS.length)
    expect(enderecoDoQr(pecaDoArquivo("secoes-indice.png")!, d)).toBe(`${SITE}/df/brasilia`)
  })

  it("RF-322 e RF-323: carrosséis com capa, itens e chamada final; só a última imagem leva QR", () => {
    expect(CARROSSEIS.vender.itens).toHaveLength(5)
    expect(CARROSSEIS.seguranca.itens).toHaveLength(4)
    expect(paginasDoCarrossel("vender")).toBe(7)
    expect(paginasDoCarrossel("seguranca")).toBe(6)
    for (const qual of ["vender", "seguranca"] as const) {
      for (let i = 1; i <= paginasDoCarrossel(qual); i++) {
        const peca = pecaDoArquivo(`carrossel-${qual}-${i}.png`)!
        expect(`${peca.largura}x${peca.altura}`).toBe("1080x1350")
        expect(enderecoDoQr(peca, d)).toBe(i === paginasDoCarrossel(qual) ? `${SITE}/df/brasilia` : null)
      }
      expect(pecaDoArquivo(`carrossel-${qual}-${paginasDoCarrossel(qual) + 1}.png`)).toBeNull()
    }
  })

  it("RF-324: cartaz de mural e panfletos em A4 a 300 dpi", () => {
    expect(tamanho("impresso-cartaz-mural.png")).toBe("2480x3508")
    expect(tamanho("impresso-panfletos.png")).toBe("2480x3508")
  })

  it("RN-324: as peças novas entram no mesmo catálogo, com SVG, nos grupos da página", () => {
    const novas = TODAS_AS_PECAS.filter((p) => !PECAS_DA_MARCA.includes(p))
    expect(novas).toHaveLength(28)
    const grupos = new Set(GRUPOS_DA_MARCA.map((g) => g.id))
    const arquivos = TODAS_AS_PECAS.map((p) => p.arquivo)
    expect(new Set(arquivos).size).toBe(arquivos.length)
    for (const p of novas) {
      expect(grupos.has(p.grupo)).toBe(true)
      expect(pedidoDaMarca(arquivoNoFormato(p, "svg"))).toEqual({ peca: p, formato: "svg" })
    }
    expect(GRUPOS_DA_MARCA.map((g) => g.id)).toEqual(["logos", "instagram", "secoes", "carrosseis", "youtube", "linkedin", "facebook", "videos", "impressos"])
  })

  it("RF-325 e RN-322: legendas novas com o endereço e sem prometer anúncio grátis", () => {
    const textos = textosProntos(d)
    for (const id of ["legenda-carrossel-vender", "legenda-carrossel-seguranca", "legenda-secoes"]) {
      const t = textos.find((x) => x.id === id)
      expect(t?.texto).toContain("classificadosdigitaisbr.com.br")
    }
    const tudo = [
      ...textos.map((t) => t.texto),
      ...SECOES_DIVULGADAS.flatMap((s) => [s.chamada, s.texto]),
      ...Object.values(CARROSSEIS).flatMap((c) => [c.capa, c.linha, ...c.itens.flatMap((i) => [i.titulo, i.texto])]),
    ].join(" ")
    expect(tudo).not.toMatch(/anunciar (é )?(de )?gr[aá]tis|anúncio gr[aá]tis/i)
  })
})
