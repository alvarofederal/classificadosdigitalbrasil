// APRESENTAÇÃO — peças da marca para divulgar nas redes (feature 030: RF-310 a RF-316; feature 031: RF-320 a RF-325).
// O catálogo diz o que existe e em que tamanho; os desenhos ficam em `app/marca/desenhos.tsx`.

import { CATEGORIAS_INICIAIS, slugDaCategoria } from "@/domain/categoria/categoria"
import { type Plano, menorPreco } from "@/domain/plano/plano"
import { formatarReais } from "./formatadores"

export type GrupoDaMarca = "logos" | "instagram" | "secoes" | "carrosseis" | "youtube" | "linkedin" | "facebook" | "videos" | "impressos"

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
  {
    id: "secoes",
    titulo: "Seções",
    explicacao:
      "Uma postagem e uma imagem de status para cada seção que mais gira nos grupos, com o QR do caderno da seção em Brasília, e o índice de todas as seções. Mande a de Veículos no grupo de carros, a de Imóveis no de imóveis.",
  },
  {
    id: "carrosseis",
    titulo: "Carrosséis",
    explicacao:
      "Conteúdo que as pessoas salvam e passam adiante. No Instagram, poste as imagens juntas, na ordem, numa postagem só (carrossel). As legendas estão nos textos prontos.",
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
  {
    id: "impressos",
    titulo: "Para imprimir",
    explicacao:
      "Folha A4 para mural de padaria, igreja, condomínio e faculdade. O cartaz tem tiras de destacar com o endereço; a folha de panfletos rende quatro, cortando nas linhas. Para gráfica, use o Vetor.",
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
  | { tipo: "secao"; secao: string; emPe: boolean }
  | { tipo: "indice" }
  | { tipo: "carrossel"; qual: QualCarrossel; pagina: number }
  | { tipo: "cartaz-mural" }
  | { tipo: "panfletos" }

export type QualCarrossel = "vender" | "seguranca"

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

/** RF-320: as seções que mais giram nos grupos, com a chamada de cada uma (RN-322: só o que o site faz). */
export const SECOES_DIVULGADAS: readonly { nome: string; curto: string; slug: string; chamada: string; texto: string }[] = [
  {
    nome: "Veículos",
    curto: "Veículos",
    chamada: "Venda seu carro ou sua moto",
    texto: "Fotos, preço e contato numa página só. E o cartaz VENDE-SE com QR Code para colar no vidro.",
  },
  {
    nome: "Imóveis",
    curto: "Imóveis",
    chamada: "Venda ou alugue seu imóvel",
    texto: "Casa, apartamento, lote e sala, com fotos e uma página própria para mandar a quem pedir.",
  },
  {
    nome: "Serviços Profissionais",
    curto: "Serviços",
    chamada: "Anuncie seu serviço",
    texto: "Eletricista, diarista, pedreiro, manicure, aulas: quem precisa procura por seção, na sua cidade.",
  },
  {
    nome: "Empregos e Formação Profissional",
    curto: "Empregos",
    chamada: "Tem vaga ou curso?",
    texto: "Anuncie vagas e cursos na seção Empregos, separados por cidade, como no jornal.",
  },
  {
    nome: "Para Sua Casa",
    curto: "Para Sua Casa",
    chamada: "Venda o que está parado",
    texto: "Móveis, eletrodomésticos e utilidades da casa, na seção Para Sua Casa.",
  },
  {
    nome: "Celulares e Tablets",
    curto: "Celulares",
    chamada: "Venda seu celular",
    texto: "Quem se interessa escreve pela página do anúncio. Seu número não aparece.",
  },
].map((s) => ({ ...s, slug: slugDaCategoria(s.nome) }))

/** RF-322 e RF-323: o texto de cada imagem dos carrosséis, entre a capa e a chamada final. */
export const CARROSSEIS: Record<QualCarrossel, { nome: string; capa: string; linha: string; itens: readonly { titulo: string; texto: string }[] }> = {
  vender: {
    nome: "Dicas para vender rápido",
    capa: "5 dicas para vender rápido",
    linha: "Salve para usar quando for anunciar",
    itens: [
      { titulo: "Foto de dia", texto: "Tire as fotos com a luz do dia, de frente, de lado e de perto. Foto escura faz a pessoa passar direto." },
      { titulo: "Preço no anúncio", texto: "Quem vê o preço já sabe se cabe no bolso. Sem preço, muita gente nem pergunta." },
      { titulo: "Diga o estado", texto: "Conte o tempo de uso e os defeitos. Quem vem ver já sabe o que vai encontrar, e a venda não cai na hora." },
      { titulo: "Responda rápido", texto: "Quem procura fala com vários vendedores ao mesmo tempo. Quem responde primeiro sai na frente." },
      { titulo: "Divulgue", texto: "Mande a imagem do anúncio nos grupos, ponha no status e cole o cartaz com QR Code no vidro." },
    ],
  },
  seguranca: {
    nome: "Compre com segurança",
    capa: "Compre com segurança",
    linha: "4 cuidados antes de fechar negócio",
    itens: [
      { titulo: "Veja antes de pagar", texto: "Não pague sinal nem reserva antes de ver o produto. Golpe começa pedindo Pix adiantado." },
      { titulo: "Lugar movimentado", texto: "Marque o encontro em lugar público, de dia, e vá acompanhado." },
      { titulo: "Preço bom demais", texto: "Desconfie de preço muito abaixo do normal e de pressa para fechar." },
      { titulo: "Confira os documentos", texto: "Carro: confira o documento e a placa no Detran. Imóvel: peça a matrícula atualizada no cartório." },
    ],
  },
}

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

/** RF-322 e RF-323: capa, itens e chamada final. */
export function paginasDoCarrossel(qual: QualCarrossel): number {
  return CARROSSEIS[qual].itens.length + 2
}

const A4 = { largura: 2480, altura: 3508 }

/** Feature 031: seções, índice, carrosséis e impressos. */
const PECAS_DA_031: PecaDaMarca[] = [
  ...SECOES_DIVULGADAS.flatMap(({ nome, slug }): PecaDaMarca[] => [
    { arquivo: `secao-${slug}.png`, rotulo: `${nome}: postagem`, grupo: "secoes", largura: 1080, altura: 1350, desenho: { tipo: "secao", secao: slug, emPe: false }, negativo: false },
    { arquivo: `secao-${slug}-status.png`, rotulo: `${nome}: status`, grupo: "secoes", ...EM_PE, desenho: { tipo: "secao", secao: slug, emPe: true }, negativo: false },
  ]),
  { arquivo: "secoes-indice.png", rotulo: "Índice das seções", grupo: "secoes", largura: 1080, altura: 1350, desenho: { tipo: "indice" }, negativo: false },
  ...(["vender", "seguranca"] as const).flatMap((qual) =>
    Array.from({ length: paginasDoCarrossel(qual) }, (_, i): PecaDaMarca => ({
      arquivo: `carrossel-${qual}-${i + 1}.png`,
      rotulo: `${CARROSSEIS[qual].nome}, ${i + 1} de ${paginasDoCarrossel(qual)}`,
      grupo: "carrosseis",
      largura: 1080,
      altura: 1350,
      desenho: { tipo: "carrossel", qual, pagina: i + 1 },
      negativo: false,
    })),
  ),
  { arquivo: "impresso-cartaz-mural.png", rotulo: "Cartaz de mural com tiras (A4)", grupo: "impressos", ...A4, desenho: { tipo: "cartaz-mural" }, negativo: false },
  { arquivo: "impresso-panfletos.png", rotulo: "4 panfletos por folha (A4)", grupo: "impressos", ...A4, desenho: { tipo: "panfletos" }, negativo: false },
]

/** O catálogo inteiro, na ordem dos grupos da página. */
export const TODAS_AS_PECAS: readonly PecaDaMarca[] = GRUPOS_DA_MARCA.flatMap((g) => [...PECAS_DA_MARCA, ...PECAS_DA_031].filter((p) => p.grupo === g.id))

/** RN-314: só o que está no catálogo tem imagem. */
export function pecaDoArquivo(arquivo: string): PecaDaMarca | null {
  return TODAS_AS_PECAS.find((p) => p.arquivo === arquivo) ?? null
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
  /** As seções ativas, na ordem do caderno (RN-321). */
  secoes: readonly { nome: string; slug: string }[]
}

/** RN-321: sem as seções do banco, valem as seções iniciais. */
export function dadosDaMarca(urlDoSite: string, planos: Plano[], secoes: readonly { nome: string; slug: string }[] = []): DadosDaMarca {
  const menor = menorPreco(planos)
  return {
    url: urlDoSite,
    endereco: urlDoSite.replace(/^https?:\/\//, ""),
    preco: formatarReais(menor?.valorCentavos ?? 100),
    dias: menor?.dias ?? 7,
    secoes: secoes.length > 0 ? secoes.map(({ nome, slug }) => ({ nome, slug })) : CATEGORIAS_INICIAIS.map((nome) => ({ nome, slug: slugDaCategoria(nome) })),
  }
}

/** O caderno de Brasília, onde estão os anúncios. */
export function cadernoDeBrasilia(d: DadosDaMarca): string {
  return `${d.url}/df/brasilia`
}

/** RN-320: o caderno da seção em Brasília; se a seção não está entre as ativas, o caderno de Brasília. */
export function cadernoDaSecao(d: DadosDaMarca, slug: string): string {
  return d.secoes.some((s) => s.slug === slug) ? `${cadernoDeBrasilia(d)}/${slug}` : cadernoDeBrasilia(d)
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
      id: "legenda-carrossel-vender",
      titulo: "Legenda do carrossel de dicas",
      explicacao: "Para o carrossel \"5 dicas para vender rápido\".",
      texto: [
        "5 dicas para vender rápido nos classificados: foto de dia, preço no anúncio, o estado contado, resposta rápida e divulgação nos grupos.",
        "Salve para usar quando for anunciar e mande para quem está vendendo alguma coisa.",
        `${anuncio} ${d.endereco} (link na bio)`,
      ].join("\n\n"),
    },
    {
      id: "legenda-carrossel-seguranca",
      titulo: "Legenda do carrossel de segurança",
      explicacao: "Para o carrossel \"Compre com segurança\".",
      texto: [
        "Antes de fechar negócio: veja o produto antes de pagar, marque em lugar movimentado, desconfie de preço bom demais e confira os documentos.",
        "Compartilhe com quem está comprando.",
        `Procure por cidade e seção, de graça e sem cadastro: ${d.endereco} (link na bio)`,
      ].join("\n\n"),
    },
    {
      id: "legenda-secoes",
      titulo: "Legenda das postagens de seção",
      explicacao: "Troque [seção] pelo nome da seção da imagem, como Veículos ou Imóveis.",
      texto: [
        "Tem alguma coisa para vender em Brasília? Anuncie no caderno de [seção], como nos classificados do jornal.",
        `${anuncio} Sem taxa sobre a venda: você combina direto com quem compra.`,
        `${d.endereco}/df/brasilia (link na bio)`,
      ].join("\n\n"),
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
