// DOMÍNIO — a Edição da semana (feature 028: RF-291, RF-293; RN-290 a RN-292; ADR-29).
// Uma página de jornal com os anúncios no ar da cidade ou de uma seção, para grupos, status e mural.

const HORA = 3_600_000
const SEMANA = 7 * 24 * HORA
/** Brasília está em UTC−3, sem horário de verão desde 2019. */
const HORA_DE_BRASILIA = -3 * HORA

/** RN-291: a edição nº 1 começa no domingo, 8/11/2026, 0h em Brasília, o primeiro domingo do site no ar. */
export const INICIO_DA_EDICAO_1 = new Date(Date.UTC(2026, 10, 8) - HORA_DE_BRASILIA)

/** RN-292: quantos anúncios cabem em cada imagem. */
export const ANUNCIOS_POR_IMAGEM = { grupo: 6, status: 8 } as const
export type FormatoDaEdicao = keyof typeof ANUNCIOS_POR_IMAGEM

/** RN-292: a edição leva no máximo 60 anúncios (10 imagens para grupos). */
export const MAXIMO_NA_EDICAO = 60
/** RN-290: na edição da cidade, até 8 anúncios de cada seção, como a página da cidade. */
export const POR_SECAO_NA_EDICAO_DA_CIDADE = 8

export interface EdicaoDaSemana {
  numero: number
  /** Domingo, 0h em Brasília. */
  inicio: Date
  /** Sábado, 23h59min59s em Brasília. */
  fim: Date
}

/** RN-291: a semana vai de domingo a sábado, na hora de Brasília; antes da nº 1, vale a nº 1. */
export function edicaoDaSemana(agora: Date): EdicaoDaSemana {
  const semanas = Math.max(0, Math.floor((agora.getTime() - INICIO_DA_EDICAO_1.getTime()) / SEMANA))
  const inicio = new Date(INICIO_DA_EDICAO_1.getTime() + semanas * SEMANA)
  return { numero: semanas + 1, inicio, fim: new Date(inicio.getTime() + SEMANA - 1) }
}

function doisDigitos(n: number): string {
  return String(n).padStart(2, "0")
}

/** A data no calendário de Brasília: "29/11", ou "05/12/2026" com o ano. */
function dataEmBrasilia(data: Date, comAno: boolean): string {
  const local = new Date(data.getTime() + HORA_DE_BRASILIA)
  const dia = `${doisDigitos(local.getUTCDate())}/${doisDigitos(local.getUTCMonth() + 1)}`
  return comAno ? `${dia}/${local.getUTCFullYear()}` : dia
}

/** "Edição nº 4 · 29/11 a 05/12/2026" */
export function tituloDaEdicao(edicao: EdicaoDaSemana): string {
  return `Edição nº ${edicao.numero} · ${dataEmBrasilia(edicao.inicio, false)} a ${dataEmBrasilia(edicao.fim, true)}`
}

/**
 * RN-292: os anúncios em partes de no máximo `porParte`, divididos por igual para nenhuma imagem sair quase vazia
 * (19 em imagens de 6: 5, 5, 5 e 4). Sem anúncio, nenhuma parte.
 */
export function emPartes<T>(itens: readonly T[], porParte: number): T[][] {
  const quantas = Math.ceil(itens.length / porParte)
  const base = Math.floor(itens.length / Math.max(quantas, 1))
  const comUmAMais = itens.length - base * quantas
  const partes: T[][] = []
  let inicio = 0
  for (let i = 0; i < quantas; i++) {
    const tamanho = base + (i < comUmAMais ? 1 : 0)
    partes.push(itens.slice(inicio, inicio + tamanho))
    inicio += tamanho
  }
  return partes
}

/** O arquivo pedido no endereço da imagem: "grupo-2.png" é a parte 2 da imagem para grupos. */
export function arquivoDaEdicao(nome: string): { formato: FormatoDaEdicao; parte: number } | null {
  const achado = /^(grupo|status)-([1-9]\d?)\.png$/.exec(nome)
  return achado ? { formato: achado[1] as FormatoDaEdicao, parte: Number(achado[2]) } : null
}

/** Nome do arquivo baixado, sem acento nem espaço: "classificados-brasilia-veiculos-edicao-4-grupo-1.png". */
export function nomeDoArquivoDaEdicao(p: { cidadeSlug: string; secaoSlug: string | null; numero: number; formato: FormatoDaEdicao; parte: number }): string {
  const partes = ["classificados", p.cidadeSlug, p.secaoSlug, "edicao", String(p.numero), p.formato, String(p.parte)]
  return `${partes
    .filter((parte): parte is string => Boolean(parte))
    .join("-")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")}.png`
}

/** Quantas seções o texto pronto nomeia; as outras viram "e mais N seções". */
const SECOES_NO_TEXTO = 4

/**
 * RF-293: o texto para mandar junto com a edição. Cidade, número e semana, quantos anúncios e de que seções,
 * e o link do caderno (RN-294), por onde o comprador vê as fotos e fala com o anunciante.
 */
export function textoDaEdicao(p: {
  cidade: string
  edicao: EdicaoDaSemana
  secao: string | null
  /** Anúncios no ar na cidade, ou na seção escolhida. */
  total: number
  /** As seções com anúncio, na ordem do caderno, com quantos anúncios no ar cada uma (usadas na edição da cidade). */
  secoes: Array<{ nome: string; total: number }>
  link: string
  /** "a partir de R$ 1,00 por 7 dias", da tabela de preços. */
  precoParaAnunciar?: string
}): string {
  const quantos = p.total === 1 ? "1 anúncio no ar" : `${p.total} anúncios no ar`
  let resumo: string
  if (p.secao) {
    resumo = `${quantos} em ${p.secao}.`
  } else {
    const maiores = [...p.secoes].sort((a, b) => b.total - a.total).slice(0, SECOES_NO_TEXTO)
    const nomes = maiores.map((s) => `${s.nome} (${s.total})`)
    const resto = p.secoes.length - maiores.length
    const lista = resto > 0 ? `${nomes.join(", ")} e mais ${resto === 1 ? "1 seção" : `${resto} seções`}` : juntarComE(nomes)
    resumo = `${quantos}: ${lista}.`
  }
  return [
    `CLASSIFICADOS DE ${p.cidade.toUpperCase()}${p.secao ? ` · ${p.secao.toUpperCase()}` : ""}`,
    tituloDaEdicao(p.edicao),
    resumo,
    `Fotos e contato: ${p.link}`,
    p.precoParaAnunciar ? `Para anunciar: ${p.precoParaAnunciar}.` : "",
  ]
    .filter((linha) => linha.length > 0)
    .join("\n")
}

function juntarComE(itens: string[]): string {
  return itens.length <= 1 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`
}
