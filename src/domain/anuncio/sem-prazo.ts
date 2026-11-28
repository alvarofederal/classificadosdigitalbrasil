// DOMÍNIO — anúncio sem prazo, do administrador (feature 025: RF-262, RN-260 a RN-266; ADR-26).

/**
 * ADR-26: o sem prazo guarda uma data de fim muito distante, e não "sem data". Assim todo filtro que compara o fim
 * com agora (caderno, contagens, sitemap, vitrine, vencimento, rodada dos vencidos) continua valendo sem mudar.
 * O ano 9000 deixa folga para contas de dias sem passar do limite das datas do banco (ano 9999).
 */
export const FIM_SEM_PRAZO = new Date(Date.UTC(9000, 0, 1))

/** RN-260: a cortesia de 0 dias é a sem prazo. Pix e banco de dias nunca têm 0 dias. */
export const DIAS_SEM_PRAZO = 0

/** RF-262: o fim é o do sem prazo (ou ainda mais distante). */
export function ehSemPrazo(expiraEm: Date | null | undefined): boolean {
  return expiraEm != null && expiraEm.getTime() >= FIM_SEM_PRAZO.getTime()
}
