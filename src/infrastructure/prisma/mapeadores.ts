// INFRAESTRUTURA — tradução entre linhas do Prisma e registros da aplicação.

import type { AnuncioRegistro } from "@/application/ports/caderno"
import { ehSemPrazo } from "@/domain/anuncio/sem-prazo"
import { type CodigoDoPlano, ehCodigoDePlano } from "@/domain/plano/plano"
import { centavosDeDecimal, centavosParaDecimal } from "@/domain/shared/dinheiro"
import type { Anuncio, Prisma } from "@/generated/prisma"

export function centavos(valor: Prisma.Decimal | null): number | null {
  return valor === null ? null : centavosDeDecimal(valor.toFixed(2))
}

export function decimal(valor: number | null): string | null {
  return valor === null ? null : centavosParaDecimal(valor)
}

/** Código guardado como texto no banco; qualquer valor estranho vira Simples. */
export function codigoDoPlano(valor: string): CodigoDoPlano {
  return ehCodigoDePlano(valor) ? valor : "SIMPLES"
}

export function paraAnuncio(linha: Anuncio): AnuncioRegistro {
  return {
    id: linha.id,
    codigo: linha.codigo,
    usuarioId: linha.usuarioId,
    categoriaId: linha.categoriaId,
    uf: linha.uf,
    cidadeCodigo: linha.cidadeCodigo,
    titulo: linha.titulo,
    texto: linha.texto,
    precoCentavos: centavos(linha.preco),
    estilo: { moldura: linha.moldura, estiloTitulo: linha.estiloTitulo, alinhamento: linha.alinhamento, estrelas: linha.estrelas },
    situacao: linha.situacao,
    planoCodigo: codigoDoPlano(linha.planoCodigo),
    prioridade: linha.prioridade,
    publicadoEm: linha.publicadoEm,
    expiraEm: linha.expiraEm,
    precosAnteriores: precosDoBanco(linha.precosAnteriores),
  }
}

/** Feature 026 (ADR-27): até 3 valores em centavos, separados por vírgula; nulo = nenhum. */
export function precosDoBanco(texto: string | null): number[] {
  if (!texto) return []
  return texto
    .split(",")
    .map((v) => Number(v))
    .filter((v) => Number.isSafeInteger(v) && v >= 0)
}

export function precosParaOBanco(precos: readonly number[] | undefined): string | null | undefined {
  if (precos === undefined) return undefined
  return precos.length > 0 ? precos.join(",") : null
}

export function dadosDoAnuncio(anuncio: Omit<AnuncioRegistro, "id">) {
  return {
    codigo: anuncio.codigo,
    usuarioId: anuncio.usuarioId,
    categoriaId: anuncio.categoriaId,
    uf: anuncio.uf,
    cidadeCodigo: anuncio.cidadeCodigo,
    titulo: anuncio.titulo,
    texto: anuncio.texto,
    preco: decimal(anuncio.precoCentavos),
    moldura: anuncio.estilo.moldura,
    estiloTitulo: anuncio.estilo.estiloTitulo,
    alinhamento: anuncio.estilo.alinhamento,
    estrelas: anuncio.estilo.estrelas,
    situacao: anuncio.situacao,
    planoCodigo: anuncio.planoCodigo,
    prioridade: anuncio.prioridade,
    publicadoEm: anuncio.publicadoEm,
    expiraEm: anuncio.expiraEm,
    // Feature 025 (RN-263): a marca sai da data, a cada gravação; serve só para a ordem do caderno e da vitrine.
    semPrazo: ehSemPrazo(anuncio.expiraEm),
    // Feature 026: sem o campo no registro, a coluna fica como está.
    precosAnteriores: precosParaOBanco(anuncio.precosAnteriores),
  }
}

/** Filtro do que está no ar (RN-13): publicado e com data de expiração no futuro. */
export function noAr(agora: Date) {
  return { situacao: "PUBLICADO" as const, expiraEm: { gt: agora } }
}

/**
 * RN-50: maior plano primeiro; no mesmo plano, quem pagou por último (expira por último).
 * Feature 025 (RN-263): no mesmo plano, os pagos antes dos sem prazo do administrador.
 */
export const ORDEM_DO_CADERNO = [{ prioridade: "desc" as const }, { semPrazo: "asc" as const }, { expiraEm: "desc" as const }, { id: "asc" as const }]

/** Vitrine da capa (RF-47): quem pagou nunca perde a vaga para um anúncio sem prazo (RN-263). */
export const ORDEM_DA_VITRINE = [{ semPrazo: "asc" as const }, { expiraEm: "desc" as const }, { id: "asc" as const }]
