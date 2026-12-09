// APLICAÇÃO — o anúncio escrito antes da conta: conferido como um anúncio de verdade, sem gravar nada (feature 032: RF-331, RN-330, RN-331).

import { type ConteudoDoAnuncio, normalizarConteudo } from "@/domain/anuncio/anuncio"
import { type Result, falhaDeValidacao, ok } from "@/domain/shared/result"
import type { CategoriaRepository, PlanoRepository } from "../../ports/caderno"
import type { Localidades } from "../../ports/localidades"
import { conferirPlano } from "../pagamentos/pagamentos"
import { validarComCatalogos } from "./gerenciar-anuncios"

/** O que a pessoa escreveu e escolheu no editor, antes de ter conta. */
export interface RascunhoDoAnuncio extends ConteudoDoAnuncio {
  planoCodigo: string
  dias: number
}

export class ConferirRascunhoUseCase {
  constructor(
    private readonly categorias: CategoriaRepository,
    private readonly localidades: Localidades,
    private readonly planos: PlanoRepository,
  ) {}

  /**
   * RN-330: as mesmas conferências do anúncio novo (texto, cidade, seção, plano e período), para a pessoa corrigir
   * no editor, e não depois de criar a conta. RN-331: não cria anúncio nem cobrança.
   */
  async executar(entrada: RascunhoDoAnuncio): Promise<Result<RascunhoDoAnuncio>> {
    const { planoCodigo, dias, ...resto } = entrada
    const conteudo = normalizarConteudo(resto)
    const erros = await validarComCatalogos(conteudo, this.categorias, this.localidades)
    const { erros: errosDoPlano } = await conferirPlano(this.planos, planoCodigo, dias)
    Object.assign(erros, errosDoPlano)
    if (Object.keys(erros).length > 0) return falhaDeValidacao(erros)
    return ok({ ...conteudo, planoCodigo, dias })
  }
}
