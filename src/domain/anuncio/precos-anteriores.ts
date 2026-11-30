// DOMÍNIO — preços anteriores riscados (feature 026: RF-270 a RF-273, RN-270 a RN-274; ADR-27).

/** RN-272: o anúncio guarda no máximo 3 preços anteriores. */
export const MAXIMO_DE_PRECOS_ANTERIORES = 3

/**
 * RF-270: a lista depois de salvar o anúncio, do mais antigo ao mais recente.
 * RN-270: só guarda o preço que esteve no ar. RN-271: pôr, tirar ou repetir o preço não é troca.
 */
export function precosDepoisDaTroca(
  anteriores: readonly number[],
  precoAtual: number | null,
  precoNovo: number | null,
  estavaNoAr: boolean,
): number[] {
  const lista = [...anteriores]
  if (!estavaNoAr || precoAtual === null || precoNovo === null || precoAtual === precoNovo) return lista
  return [...lista, precoAtual].slice(-MAXIMO_DE_PRECOS_ANTERIORES)
}

/**
 * RF-271 e RN-273: os preços antigos maiores que o atual, do mais antigo ao mais recente, cada valor uma vez
 * (fica a vez mais recente). RN-274: sem preço atual, nada.
 */
export function precosRiscados(anteriores: readonly number[] | undefined, precoAtual: number | null): number[] {
  if (precoAtual === null || !anteriores) return []
  const maiores = anteriores.filter((p) => p > precoAtual)
  return maiores.filter((p, i) => maiores.lastIndexOf(p) === i)
}

/** RF-272 e RF-273: na caixa do caderno, nas imagens e no cartaz, só o último preço riscado. */
export function ultimoPrecoRiscado(anteriores: readonly number[] | undefined, precoAtual: number | null): number | null {
  const riscados = precosRiscados(anteriores, precoAtual)
  return riscados.length > 0 ? riscados[riscados.length - 1] : null
}
