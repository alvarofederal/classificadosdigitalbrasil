// DOMÍNIO — visitas do site inteiro para o Painel (feature 033: RF-341, RF-342, RN-342, RN-343).

import { type Dia, type VisitasDoDia, somarDias } from "../anuncio/visitas"

/** RN-342: cada pessoa soma no máximo isto de páginas por dia; o resto é recarregar sem parar ou robô. */
export const LIMITE_DE_PAGINAS_POR_PESSOA_NO_DIA = 300

/** RN-342: a mesma página, no mesmo navegador, só conta de novo depois disto. */
export const INTERVALO_ENTRE_AVISOS_DA_MESMA_PAGINA_MS = 30 * 60_000

/** RF-342: o gráfico do Resumo. */
export const DIAS_NO_GRAFICO_DO_PAINEL = 30

/** RF-340: o Painel não conta como visita do site. */
export function paginaContaComoVisita(caminho: string): boolean {
  return !(caminho === "/painel" || caminho.startsWith("/painel/"))
}

export interface Periodo {
  inicio: Dia
  fim: Dia
}

export interface PeriodosDoPainel {
  hoje: Periodo
  semana: Periodo
  mes: Periodo
}

/** RN-343: os três períodos terminam hoje, no dia de Brasília. */
export function periodosDoPainel(hoje: Dia): PeriodosDoPainel {
  return {
    hoje: { inicio: hoje, fim: hoje },
    semana: { inicio: somarDias(hoje, -6), fim: hoje },
    mes: { inicio: somarDias(hoje, -(DIAS_NO_GRAFICO_DO_PAINEL - 1)), fim: hoje },
  }
}

export interface LinhaDoDia {
  dia: Dia
  pessoas: number
  paginas: number
}

/** RF-342: um ponto por dia, do mais antigo a hoje; dia sem visita entra com zero. No gráfico, "visitas" são as páginas. */
export function serieDoPainel(linhas: LinhaDoDia[], hoje: Dia, dias = DIAS_NO_GRAFICO_DO_PAINEL): VisitasDoDia[] {
  const porDia = new Map(linhas.map((l) => [l.dia, l]))
  return Array.from({ length: dias }, (_, i) => {
    const dia = somarDias(hoje, i - (dias - 1))
    const linha = porDia.get(dia)
    return { dia, visitas: linha?.paginas ?? 0, pessoas: linha?.pessoas ?? 0 }
  })
}
