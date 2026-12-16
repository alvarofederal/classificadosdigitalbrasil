// DOMÍNIO — a lista "Meus anúncios": a ordem e o próximo passo de cada anúncio (feature 036: RN-370, RN-371).

import { type Situacao, type SituacaoExibida, situacaoExibida } from "./anuncio"

/** RN-371: nos últimos dias do prazo, o próximo passo passa a ser renovar. */
export const DIAS_PARA_RENOVAR = 3

const DIA_EM_MS = 86_400_000

export type ProximoPasso = "PAGAR" | "PUBLICAR" | "RENOVAR" | "DIVULGAR" | "ATIVAR"

interface AnuncioDaLista {
  situacao: Situacao
  expiraEm: Date | null
  criadoEm: Date
}

export interface ItemDaLista<T> {
  anuncio: T
  situacao: SituacaoExibida
}

const ORDEM: Partial<Record<SituacaoExibida, number>> = { AGUARDANDO_PAGAMENTO: 0, NO_AR: 1, DESATIVADO: 2 }

/** RN-370: em andamento, o que falta pagar, o que está no ar e o desativado; os vencidos à parte. */
export function organizarLista<T extends AnuncioDaLista>(anuncios: T[], agora: Date): { emAndamento: ItemDaLista<T>[]; expirados: ItemDaLista<T>[] } {
  const itens = anuncios.map((anuncio) => ({ anuncio, situacao: situacaoExibida(anuncio.situacao, anuncio.expiraEm, agora) }))
  const lugar = (item: ItemDaLista<T>) => ORDEM[item.situacao] ?? 3
  return {
    emAndamento: itens
      .filter((i) => i.situacao !== "EXPIRADO")
      .sort((a, b) => lugar(a) - lugar(b) || b.anuncio.criadoEm.getTime() - a.anuncio.criadoEm.getTime()),
    expirados: itens.filter((i) => i.situacao === "EXPIRADO").sort((a, b) => (b.anuncio.expiraEm?.getTime() ?? 0) - (a.anuncio.expiraEm?.getTime() ?? 0)),
  }
}

/** RN-371: um anúncio, um botão. */
export function proximoPasso(
  { situacao, temPixEmAberto, expiraEm }: { situacao: SituacaoExibida; temPixEmAberto: boolean; expiraEm: Date | null },
  agora: Date,
): ProximoPasso | null {
  if (situacao === "REMOVIDO" || situacao === "APAGADO") return null
  if (temPixEmAberto) return "PAGAR"
  if (situacao === "AGUARDANDO_PAGAMENTO") return "PUBLICAR"
  if (situacao === "DESATIVADO") return "ATIVAR"
  if (situacao === "EXPIRADO") return "RENOVAR"
  return acabando(expiraEm, agora) ? "RENOVAR" : "DIVULGAR"
}

/** Faltam até 3 dias para o fim do prazo. */
export function acabando(expiraEm: Date | null, agora: Date): boolean {
  return expiraEm !== null && expiraEm.getTime() - agora.getTime() <= DIAS_PARA_RENOVAR * DIA_EM_MS
}
