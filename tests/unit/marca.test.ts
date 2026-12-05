// Feature 030: peças da marca para divulgação (RF-310 a RF-316; RN-310, RN-312, RN-314, RN-315).
import { describe, expect, it } from "vitest"
import type { Plano } from "@/domain/plano/plano"
import {
  DESTAQUES,
  GRUPOS_DA_MARCA,
  PECAS_DA_MARCA,
  TODAS_AS_PECAS,
  VIDEOS_DOS_ROTEIROS,
  arquivoNoFormato,
  dadosDaMarca,
  pecaDoArquivo,
  pedidoDaMarca,
  textosProntos,
} from "@/lib/marca"

const SITE = "https://classificadosdigitaisbr.com.br"
const PLANOS = [{ codigo: "SIMPLES", precos: { 7: 100, 15: 200 } }, { codigo: "FOTOS", precos: { 7: 1000 } }] as unknown as Plano[]
const dados = dadosDaMarca(SITE, PLANOS)

const tamanho = (arquivo: string) => {
  const p = pecaDoArquivo(arquivo)
  return p ? `${p.largura}x${p.altura}` : null
}

describe("Peças da marca (feature 030)", () => {
  it("RF-311: logos com o nome na horizontal, quadrado e redondo e a sigla CDB quadrada e redonda, cada um também em negativo", () => {
    const logos = PECAS_DA_MARCA.filter((p) => p.grupo === "logos").map((p) => p.arquivo)
    for (const nome of ["logo", "logo-quadrado", "logo-redondo", "sigla-quadrada", "sigla-redonda"]) {
      expect(logos).toContain(`${nome}.png`)
      expect(logos).toContain(`${nome}-negativo.png`)
    }
    expect(tamanho("logo.png")).toBe("2000x800")
    expect(pecaDoArquivo("logo-negativo.png")?.negativo).toBe(true)
    expect(PECAS_DA_MARCA.filter((p) => p.negativo).every((p) => p.grupo === "logos")).toBe(true)
  })

  it("RF-312: Instagram com foto do perfil, três postagens, story e quatro capas de destaque", () => {
    expect(tamanho("instagram-perfil.png")).toBe("1080x1080")
    for (const n of [1, 2, 3]) expect(tamanho(`instagram-postagem-${n}.png`)).toBe("1080x1350")
    expect(tamanho("instagram-story.png")).toBe("1080x1920")
    expect(DESTAQUES).toHaveLength(4)
    expect(PECAS_DA_MARCA.filter((p) => p.desenho.tipo === "destaque").map((p) => p.arquivo)).toEqual([
      "instagram-destaque-anunciar.png",
      "instagram-destaque-procurar.png",
      "instagram-destaque-precos.png",
      "instagram-destaque-edicao.png",
    ])
  })

  it("RF-313: YouTube, LinkedIn e Facebook nos tamanhos de cada rede", () => {
    expect(tamanho("youtube-banner.png")).toBe("2560x1440")
    expect(tamanho("youtube-perfil.png")).toBe("1080x1080")
    expect(tamanho("linkedin-capa-pagina.png")).toBe("1128x191")
    expect(tamanho("linkedin-capa-perfil.png")).toBe("1584x396")
    expect(tamanho("linkedin-postagem.png")).toBe("1200x630")
    expect(tamanho("facebook-capa.png")).toBe("1640x624")
    expect(tamanho("facebook-postagem.png")).toBe("1200x630")
  })

  it("RF-314: capa de cada vídeo dos roteiros, em pé e deitada", () => {
    expect(VIDEOS_DOS_ROTEIROS).toHaveLength(5)
    for (const { numero } of VIDEOS_DOS_ROTEIROS) {
      expect(tamanho(`video-${numero}-reels.png`)).toBe("1080x1920")
      expect(tamanho(`video-${numero}-youtube.png`)).toBe("1280x720")
    }
    expect(VIDEOS_DOS_ROTEIROS[1].titulo(dados.preco)).toBe(`Anuncie por ${dados.preco}`)
  })

  it("RF-310: cada peça está num grupo da página e tem arquivo único", () => {
    const grupos = new Set(GRUPOS_DA_MARCA.map((g) => g.id))
    const arquivos = PECAS_DA_MARCA.map((p) => p.arquivo)
    expect(new Set(arquivos).size).toBe(arquivos.length)
    for (const p of PECAS_DA_MARCA) {
      expect(grupos.has(p.grupo)).toBe(true)
      expect(p.arquivo).toMatch(/^[a-z0-9-]+\.png$/)
    }
    // Os grupos da feature 031 (seções, carrosséis, impressos) têm as peças em TODAS_AS_PECAS.
    for (const g of GRUPOS_DA_MARCA) expect(TODAS_AS_PECAS.some((p) => p.grupo === g.id)).toBe(true)
  })

  it("RN-314: arquivo fora do catálogo não tem imagem", () => {
    expect(pecaDoArquivo("nao-existe.png")).toBeNull()
    expect(pecaDoArquivo("logo")).toBeNull()
    expect(pecaDoArquivo("../logo.png")).toBeNull()
  })

  it("RF-316: cada peça também sai em SVG (vetor), com o mesmo nome", () => {
    expect(pedidoDaMarca("logo.svg")).toEqual({ peca: pecaDoArquivo("logo.png"), formato: "svg" })
    expect(pedidoDaMarca("logo.png")).toEqual({ peca: pecaDoArquivo("logo.png"), formato: "png" })
    for (const p of PECAS_DA_MARCA) {
      expect(pedidoDaMarca(arquivoNoFormato(p, "svg"))?.peca).toBe(p)
      expect(arquivoNoFormato(p, "png")).toBe(p.arquivo)
    }
    expect(arquivoNoFormato(pecaDoArquivo("sigla-redonda-negativo.png")!, "svg")).toBe("sigla-redonda-negativo.svg")
    expect(pedidoDaMarca("nao-existe.svg")).toBeNull()
    expect(pedidoDaMarca("logo.jpg")).toBeNull()
  })

  it("RN-310: o endereço e o menor preço à venda vêm do site e dos planos", () => {
    expect(dados).toMatchObject({ url: SITE, endereco: "classificadosdigitaisbr.com.br", preco: expect.stringMatching(/^R\$\s1,00$/), dias: 7 })
    // Sem planos (banco fora do ar), as peças saem com o preço de lançamento em vez de quebrar.
    expect(dadosDaMarca(SITE, [])).toMatchObject({ preco: expect.stringMatching(/^R\$\s1,00$/), dias: 7 })
  })

  it("RF-315 e RN-310: os textos prontos usam o endereço do site e o preço, nunca o .vercel.app", () => {
    const textos = textosProntos(dados)
    expect(textos.map((t) => t.id)).toEqual([
      "bio-instagram",
      "link-da-bio",
      "legenda-primeira-postagem",
      "descricao-youtube",
      "sobre-linkedin",
      "legenda-carrossel-vender",
      "legenda-carrossel-seguranca",
      "legenda-secoes",
      "apresentacao-facebook",
    ])
    for (const t of textos) {
      expect(t.texto).not.toMatch(/vercel\.app/)
      if (t.id !== "bio-instagram" && t.id !== "apresentacao-facebook") expect(t.texto).toContain("classificadosdigitaisbr.com.br")
    }
    expect(textos.find((t) => t.id === "link-da-bio")?.texto).toBe("classificadosdigitaisbr.com.br/df/brasilia")
    expect(textos.find((t) => t.id === "bio-instagram")?.texto).toContain(dados.preco)
  })

  it("RN-315: cada texto cabe no limite da rede, e a bio do Instagram em 150 caracteres", () => {
    const textos = textosProntos(dados)
    expect(textos.find((t) => t.id === "bio-instagram")?.limite).toBe(150)
    for (const t of textos) if (t.limite) expect(t.texto.length, t.id).toBeLessThanOrEqual(t.limite)
  })
})
