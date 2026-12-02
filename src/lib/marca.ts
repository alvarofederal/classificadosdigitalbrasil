// APRESENTAÇÃO — peças da marca para divulgar nas redes (feature 030: RF-310 a RF-315; RN-310, RN-314, RN-315).
// O catálogo diz o que existe e em que tamanho; os desenhos ficam em `app/marca/desenhos.tsx`.

import { type Plano, menorPreco } from "@/domain/plano/plano"
import { formatarReais } from "./formatadores"

export type GrupoDaMarca = "logos" | "instagram" | "youtube" | "linkedin" | "facebook" | "videos"

export const GRUPOS_DA_MARCA: readonly { id: GrupoDaMarca; titulo: string; explicacao: string }[] = [
  {
    id: "logos",
    titulo: "Logos",
    explicacao: "O nome como no cabeçalho do site e a sigla CDB. O redondo tem fundo transparente fora do círculo; o negativo é branco no preto.",
  },
  {
    id: "instagram",
    titulo: "Instagram",
    explicacao: "Foto do perfil, as três primeiras postagens do feed, um story e as capas dos destaques. A capa de destaque mostra só o círculo do meio.",
  },
  { id: "youtube", titulo: "YouTube", explicacao: "Banner do canal e foto do perfil. O texto do banner fica no meio, a parte que aparece no celular, na TV e no computador." },
  {
    id: "linkedin",
    titulo: "LinkedIn",
    explicacao: "Capa da página da empresa, capa do seu perfil e uma postagem. O canto de baixo à esquerda fica livre para a foto do perfil.",
  },
  { id: "facebook", titulo: "Facebook", explicacao: "Capa da página e uma postagem. A capa deixa o texto no meio, que o celular não corta." },
  {
    id: "videos",
    titulo: "Capas dos vídeos",
    explicacao: "Uma capa para cada vídeo dos roteiros: em pé para Reels e stories, deitada para a miniatura do YouTube.",
  },
]

export type QualPostagem = "apresentacao" | "como-anunciar" | "para-quem-procura"

export type Desenho =
  | { tipo: "nome" }
  | { tipo: "nome-quadrado" }
  | { tipo: "nome-redondo" }
  | { tipo: "sigla-quadrada" }
  | { tipo: "sigla-redonda" }
  | { tipo: "perfil" }
  | { tipo: "postagem"; qual: QualPostagem }
  | { tipo: "story" }
  | { tipo: "destaque"; palavra: string }
  | { tipo: "banner-youtube" }
  | { tipo: "capa-linkedin-pagina" }
  | { tipo: "capa-linkedin-perfil" }
  | { tipo: "capa-facebook" }
  | { tipo: "postagem-deitada" }
  | { tipo: "capa-video"; video: number; deitada: boolean }

export interface PecaDaMarca {
  /** Nome do arquivo em `/marca/<arquivo>` e no download. */
  arquivo: string
  rotulo: string
  grupo: GrupoDaMarca
  largura: number
  altura: number
  desenho: Desenho
  /** Branco no preto (só nos logos). */
  negativo: boolean
}

/** Os cinco vídeos dos roteiros (nota "Roteiros de vídeo do Classificados" no cofre do Álvaro, 2026-11-30). */
export const VIDEOS_DOS_ROTEIROS: readonly { numero: number; titulo: (preco: string) => string; linha: string }[] = [
  { numero: 1, titulo: () => "Como procurar", linha: "De graça e sem cadastro" },
  { numero: 2, titulo: (preco) => `Anuncie por ${preco}`, linha: "Pago por Pix, no ar quando o Pix cai" },
  { numero: 3, titulo: () => "Divulgue seu anúncio", linha: "Imagem para o status e para os grupos" },
  { numero: 4, titulo: () => "Cartaz com QR Code", linha: "Cole no vidro do carro" },
  { numero: 5, titulo: () => "Edição da semana", linha: "Os classificados da semana em imagem" },
]

/** As palavras das capas de destaque do Instagram. */
export const DESTAQUES = ["Anunciar", "Procurar", "Preços", "Edição"] as const

const QUADRADO = { largura: 1080, altura: 1080 }
const EM_PE = { largura: 1080, altura: 1920 }

function logo(arquivo: string, rotulo: string, desenho: Desenho, tamanho: { largura: number; altura: number }): PecaDaMarca[] {
  return [
    { arquivo: `${arquivo}.png`, rotulo, grupo: "logos", ...tamanho, desenho, negativo: false },
    { arquivo: `${arquivo}-negativo.png`, rotulo: `${rotulo}, negativo`, grupo: "logos", ...tamanho, desenho, negativo: true },
  ]
}

function semAcento(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
}

/** RF-311 a RF-314. A ordem é a da página. */
export const PECAS_DA_MARCA: readonly PecaDaMarca[] = [
  ...logo("logo", "Logo horizontal", { tipo: "nome" }, { largura: 2000, altura: 800 }),
  ...logo("logo-quadrado", "Logo quadrado", { tipo: "nome-quadrado" }, QUADRADO),
  ...logo("logo-redondo", "Logo redondo", { tipo: "nome-redondo" }, QUADRADO),
  ...logo("sigla-quadrada", "Sigla CDB quadrada", { tipo: "sigla-quadrada" }, QUADRADO),
  ...logo("sigla-redonda", "Sigla CDB redonda", { tipo: "sigla-redonda" }, QUADRADO),

  { arquivo: "instagram-perfil.png", rotulo: "Foto do perfil", grupo: "instagram", ...QUADRADO, desenho: { tipo: "perfil" }, negativo: false },
  ...(
    [
      ["apresentacao", "1ª postagem: apresentação"],
      ["como-anunciar", "2ª postagem: como anunciar"],
      ["para-quem-procura", "3ª postagem: para quem procura"],
    ] as const
  ).map(
    ([qual, rotulo], i): PecaDaMarca => ({
      arquivo: `instagram-postagem-${i + 1}.png`,
      rotulo,
      grupo: "instagram",
      largura: 1080,
      altura: 1350,
      desenho: { tipo: "postagem", qual },
      negativo: false,
    }),
  ),
  { arquivo: "instagram-story.png", rotulo: "Story", grupo: "instagram", ...EM_PE, desenho: { tipo: "story" }, negativo: false },
  ...DESTAQUES.map(
    (palavra): PecaDaMarca => ({
      arquivo: `instagram-destaque-${semAcento(palavra)}.png`,
      rotulo: `Capa de destaque: ${palavra}`,
      grupo: "instagram",
      ...EM_PE,
      desenho: { tipo: "destaque", palavra },
      negativo: false,
    }),
  ),

  { arquivo: "youtube-banner.png", rotulo: "Banner do canal", grupo: "youtube", largura: 2560, altura: 1440, desenho: { tipo: "banner-youtube" }, negativo: false },
  { arquivo: "youtube-perfil.png", rotulo: "Foto do perfil", grupo: "youtube", ...QUADRADO, desenho: { tipo: "perfil" }, negativo: false },

  { arquivo: "linkedin-capa-pagina.png", rotulo: "Capa da página", grupo: "linkedin", largura: 1128, altura: 191, desenho: { tipo: "capa-linkedin-pagina" }, negativo: false },
  { arquivo: "linkedin-capa-perfil.png", rotulo: "Capa do perfil pessoal", grupo: "linkedin", largura: 1584, altura: 396, desenho: { tipo: "capa-linkedin-perfil" }, negativo: false },
  { arquivo: "linkedin-logo.png", rotulo: "Logo da página", grupo: "linkedin", ...QUADRADO, desenho: { tipo: "perfil" }, negativo: false },
  { arquivo: "linkedin-postagem.png", rotulo: "Postagem", grupo: "linkedin", largura: 1200, altura: 630, desenho: { tipo: "postagem-deitada" }, negativo: false },

  { arquivo: "facebook-capa.png", rotulo: "Capa da página", grupo: "facebook", largura: 1640, altura: 624, desenho: { tipo: "capa-facebook" }, negativo: false },
  { arquivo: "facebook-perfil.png", rotulo: "Foto do perfil", grupo: "facebook", ...QUADRADO, desenho: { tipo: "perfil" }, negativo: false },
  { arquivo: "facebook-postagem.png", rotulo: "Postagem", grupo: "facebook", largura: 1200, altura: 630, desenho: { tipo: "postagem-deitada" }, negativo: false },

  ...VIDEOS_DOS_ROTEIROS.flatMap(({ numero }): PecaDaMarca[] => [
    { arquivo: `video-${numero}-reels.png`, rotulo: `Vídeo ${numero}, em pé`, grupo: "videos", ...EM_PE, desenho: { tipo: "capa-video", video: numero, deitada: false }, negativo: false },
    {
      arquivo: `video-${numero}-youtube.png`,
      rotulo: `Vídeo ${numero}, deitada`,
      grupo: "videos",
      largura: 1280,
      altura: 720,
      desenho: { tipo: "capa-video", video: numero, deitada: true },
      negativo: false,
    },
  ]),
]

/** RN-314: só o que está no catálogo tem imagem. */
export function pecaDoArquivo(arquivo: string): PecaDaMarca | null {
  return PECAS_DA_MARCA.find((p) => p.arquivo === arquivo) ?? null
}

export type FormatoDaMarca = "png" | "svg"

/** RF-316: cada peça sai em PNG e em SVG (vetor), com o mesmo nome: `logo.png` e `logo.svg`. */
export function pedidoDaMarca(arquivo: string): { peca: PecaDaMarca; formato: FormatoDaMarca } | null {
  const svg = arquivo.endsWith(".svg")
  const peca = pecaDoArquivo(svg ? `${arquivo.slice(0, -4)}.png` : arquivo)
  return peca ? { peca, formato: svg ? "svg" : "png" } : null
}

/** O nome da peça no formato pedido: `logo.png` ou `logo.svg`. */
export function arquivoNoFormato(peca: PecaDaMarca, formato: FormatoDaMarca): string {
  return formato === "png" ? peca.arquivo : `${peca.arquivo.slice(0, -4)}.svg`
}

/** O que as peças e os textos precisam saber do site, lido na hora (RN-310). */
export interface DadosDaMarca {
  /** `https://…`, para o QR Code. */
  url: string
  /** O endereço sem o `https://`, para escrever. */
  endereco: string
  /** O menor preço à venda, como "R$ 1,00". */
  preco: string
  dias: number
}

export function dadosDaMarca(urlDoSite: string, planos: Plano[]): DadosDaMarca {
  const menor = menorPreco(planos)
  return {
    url: urlDoSite,
    endereco: urlDoSite.replace(/^https?:\/\//, ""),
    preco: formatarReais(menor?.valorCentavos ?? 100),
    dias: menor?.dias ?? 7,
  }
}

export interface TextoPronto {
  id: string
  titulo: string
  explicacao: string
  texto: string
  /** O limite da rede, quando há (RN-315). */
  limite?: number
}

/** RF-315. Objetivos, sem slogan (RN-311). */
export function textosProntos(d: DadosDaMarca): TextoPronto[] {
  const anuncio = `Anúncio a partir de ${d.preco} por ${d.dias} dias, pago por Pix.`
  return [
    {
      id: "bio-instagram",
      titulo: "Bio do Instagram",
      explicacao: "Em Editar perfil → Bio.",
      texto: `Classificados por cidade e seção, como no caderno do jornal. Procurar é de graça. ${anuncio}`,
      limite: 150,
    },
    {
      id: "link-da-bio",
      titulo: "Link da bio",
      explicacao: "O caderno de Brasília, onde estão os anúncios. É o link que os roteiros dos vídeos mandam abrir.",
      texto: `${d.endereco}/df/brasilia`,
    },
    {
      id: "legenda-primeira-postagem",
      titulo: "Legenda da 1ª postagem",
      explicacao: "Para a postagem de apresentação. Serve também para o Facebook e o LinkedIn.",
      texto: [
        "Os Classificados Digitais do Brasil estão no ar: classificados por cidade e seção, como no caderno do jornal.",
        "Para procurar: escolha a cidade e a seção. É de graça e não precisa de cadastro. Para falar com o anunciante, mande mensagem pela página do anúncio.",
        `Para anunciar: crie a conta, escreva o anúncio e pague pelo Pix. ${anuncio} O anúncio entra no ar quando o Pix cai e vem com imagem para o status, cartaz com QR Code e link curto.`,
        `${d.endereco} (link na bio)`,
      ].join("\n\n"),
    },
    {
      id: "descricao-youtube",
      titulo: "Descrição do canal do YouTube",
      explicacao: "Em Personalizar canal → Informações básicas → Descrição.",
      texto: [
        "Classificados Digitais do Brasil: classificados por cidade e seção, como no caderno do jornal.",
        "Aqui ficam os vídeos que mostram como procurar, como anunciar e como divulgar o seu anúncio.",
        `Procurar é de graça e não precisa de cadastro. ${anuncio}`,
        d.endereco,
      ].join("\n\n"),
      limite: 1000,
    },
    {
      id: "sobre-linkedin",
      titulo: "Sobre, no LinkedIn",
      explicacao: "Na página da empresa: Editar página → Visão geral.",
      texto: [
        "Classificados Digitais do Brasil é um site de classificados por cidade e seção, no formato do caderno de jornal.",
        `Quem procura escolhe a cidade e a seção, de graça e sem cadastro. Quem anuncia cria a conta, monta o anúncio vendo como ele sai no caderno e paga pelo Pix: ${anuncio.charAt(0).toLowerCase()}${anuncio.slice(1)}`,
        "Cada anúncio vem com imagem para o status, cartaz com QR Code e link curto para divulgar.",
        d.endereco,
      ].join("\n\n"),
      limite: 2000,
    },
    {
      id: "apresentacao-facebook",
      titulo: "Apresentação, no Facebook",
      explicacao: "No perfil da página → Adicionar apresentação.",
      texto: `Classificados por cidade e seção, como no caderno do jornal. Anúncio a partir de ${d.preco}.`,
      limite: 101,
    },
  ]
}
