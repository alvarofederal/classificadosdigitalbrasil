// APLICAÇÃO — o anúncio do administrador: sem limite, de graça e sem prazo (feature 025: RF-260, RN-260, RN-261; ADR-26).

import { ALFABETO_DO_CODIGO, type ConteudoDoAnuncio, TAMANHO_DO_CODIGO, normalizarConteudo } from "@/domain/anuncio/anuncio"
import { DIAS_SEM_PRAZO } from "@/domain/anuncio/sem-prazo"
import { ehCodigoDePlano } from "@/domain/plano/plano"
import { type Result, falhaDeValidacao, ok } from "@/domain/shared/result"
import type { AnuncioRepository, CategoriaRepository, PlanoRepository } from "../../ports/caderno"
import type { Localidades } from "../../ports/localidades"
import type { GeradorDeCodigo } from "../../ports/sistema"
import type { PublicarCortesiaUseCase } from "../pagamentos/pagamentos"
import { validarComCatalogos } from "./gerenciar-anuncios"

/**
 * RF-260: o administrador escreve o anúncio como o anunciante, escolhe qualquer plano do catálogo, e o anúncio
 * vai ao caderno na hora, na conta dele, como cortesia sem prazo (RN-260), pelo mesmo caminho da cortesia do Painel.
 */
export class CriarAnuncioDoAdministradorUseCase {
  constructor(
    private readonly anuncios: AnuncioRepository,
    private readonly categorias: CategoriaRepository,
    private readonly localidades: Localidades,
    private readonly codigos: GeradorDeCodigo,
    private readonly planos: PlanoRepository,
    private readonly cortesia: PublicarCortesiaUseCase,
  ) {}

  async executar(
    adminId: string,
    entrada: ConteudoDoAnuncio & { planoCodigo: string },
  ): Promise<Result<{ anuncioId: string; codigo: string; publicado: boolean }>> {
    const { planoCodigo, ...resto } = entrada
    const conteudo = normalizarConteudo(resto)
    const erros = await validarComCatalogos(conteudo, this.categorias, this.localidades)
    // Todos os planos, até Vitrine, mesmo os que não estão à venda: o anúncio é do dono do site.
    const plano = ehCodigoDePlano(planoCodigo) ? await this.planos.buscar(planoCodigo) : null
    if (!plano) erros.planoCodigo = "Escolha o plano."
    if (!plano || Object.keys(erros).length > 0) return falhaDeValidacao(erros)

    let codigo = this.codigos.codigo(ALFABETO_DO_CODIGO, TAMANHO_DO_CODIGO)
    while (await this.anuncios.existeCodigo(codigo)) codigo = this.codigos.codigo(ALFABETO_DO_CODIGO, TAMANHO_DO_CODIGO)

    const anuncioId = await this.anuncios.inserir({
      ...conteudo,
      codigo,
      usuarioId: adminId,
      situacao: "AGUARDANDO_PAGAMENTO",
      planoCodigo: plano.codigo,
      prioridade: 0,
      publicadoEm: null,
      expiraEm: null,
    })
    const publicado = await this.cortesia.executar({ adminId, anuncioId, planoCodigo: plano.codigo, dias: DIAS_SEM_PRAZO, semPrazo: true })
    // Raro (o banco caiu no meio): o anúncio fica salvo, e a tela dele no Painel oferece a cortesia de novo.
    if (!publicado.ok) console.error("[anúncio do administrador] salvo sem ir ao caderno", codigo, publicado.codigo)
    return ok({ anuncioId, codigo, publicado: publicado.ok })
  }
}
