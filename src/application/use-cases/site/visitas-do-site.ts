// APLICAÇÃO — contar as visitas do site inteiro e montar o que o Painel mostra (feature 033: RF-340 a RF-343, RN-340 a RN-344).

import { type VisitasDoDia, diaDeBrasilia, ehRobo, normalizarIp, somarDias } from "@/domain/anuncio/visitas"
import {
  DIAS_NO_GRAFICO_DO_PAINEL,
  LIMITE_DE_PAGINAS_POR_PESSOA_NO_DIA,
  type PeriodosDoPainel,
  paginaContaComoVisita,
  periodosDoPainel,
  serieDoPainel,
} from "@/domain/site/visitas-do-site"
import type { Perfil } from "@/domain/usuario/usuario"
import type { Relogio } from "../../ports/sistema"
import type { AnonimizadorDeVisitante, TotaisDoPeriodo, VisitasDoSiteQuery, VisitasDoSiteRepository } from "../../ports/visitas"

/** RN-340: a mesma chave da feature 013, com "site" no lugar do anúncio, para não se misturar com as visitas de anúncio. */
export const CHAVE_DO_SITE = "site"

export interface EntradaDaVisitaDoSite {
  caminho: string
  ip: string | null
  navegador: string | null
  quemVe: { perfil: Perfil } | null
}

export type ResultadoDaVisitaDoSite =
  | { contada: true; pessoa: "NOVA" | "REPETIDA" }
  | { contada: false; motivo: "ROBO" | "ADMIN" | "PAINEL" | "SEM_IP" | "DESLIGADA" | "NO_LIMITE" }

export class RegistrarVisitaDoSiteUseCase {
  constructor(
    private readonly visitas: VisitasDoSiteRepository,
    private readonly anonimizador: AnonimizadorDeVisitante,
    private readonly relogio: Relogio,
  ) {}

  async executar(entrada: EntradaDaVisitaDoSite): Promise<ResultadoDaVisitaDoSite> {
    // RN-341: robôs, o administrador e o Painel não contam; nada disso chega ao banco.
    if (ehRobo(entrada.navegador)) return { contada: false, motivo: "ROBO" }
    if (entrada.quemVe?.perfil === "ADMIN") return { contada: false, motivo: "ADMIN" }
    if (!paginaContaComoVisita(entrada.caminho)) return { contada: false, motivo: "PAINEL" }
    const ip = normalizarIp(entrada.ip)
    if (!ip) return { contada: false, motivo: "SEM_IP" }
    // RN-344: sem o segredo, não há como contar pessoas sem guardar o IP; então não se conta nada.
    const chave = this.anonimizador.chave(CHAVE_DO_SITE, ip, (entrada.navegador ?? "").trim())
    if (!chave) return { contada: false, motivo: "DESLIGADA" }
    const registro = await this.visitas.registrar({ dia: diaDeBrasilia(this.relogio.agora()), chave }, LIMITE_DE_PAGINAS_POR_PESSOA_NO_DIA)
    if (registro === "NO_LIMITE") return { contada: false, motivo: "NO_LIMITE" }
    return { contada: true, pessoa: registro }
  }
}

export interface ResumoDasVisitasDoSite {
  /** RN-344: falso sem o segredo das visitas. */
  ligada: boolean
  hoje: TotaisDoPeriodo
  semana: TotaisDoPeriodo
  mes: TotaisDoPeriodo
  periodos: PeriodosDoPainel
  /** RF-342: os últimos 30 dias, com zero nos dias sem visita. */
  dias: VisitasDoDia[]
  maiorDia: number
  /** RF-343 */
  desde: string | null
}

export class ResumoDasVisitasDoSiteUseCase {
  constructor(
    private readonly consulta: VisitasDoSiteQuery,
    private readonly anonimizador: AnonimizadorDeVisitante,
    private readonly relogio: Relogio,
  ) {}

  async executar(): Promise<ResumoDasVisitasDoSite> {
    const hoje = diaDeBrasilia(this.relogio.agora())
    const periodos = periodosDoPainel(hoje)
    const [dia, semana, mes, linhas, desde] = await Promise.all([
      this.consulta.totais(periodos.hoje.inicio, periodos.hoje.fim),
      this.consulta.totais(periodos.semana.inicio, periodos.semana.fim),
      this.consulta.totais(periodos.mes.inicio, periodos.mes.fim),
      this.consulta.porDia(somarDias(hoje, -(DIAS_NO_GRAFICO_DO_PAINEL - 1))),
      this.consulta.primeiroDia(),
    ])
    const dias = serieDoPainel(linhas, hoje)
    return {
      ligada: this.anonimizador.ligado,
      hoje: dia,
      semana,
      mes,
      periodos,
      dias,
      maiorDia: Math.max(0, ...dias.map((d) => d.visitas)),
      desde,
    }
  }
}
