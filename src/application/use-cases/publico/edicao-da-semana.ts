// APLICAÇÃO — monta a Edição da semana de uma cidade ou de uma seção (feature 028: RF-292; RN-290, RN-292, RN-295, RN-296; ADR-29).

import { type EdicaoDaSemana, MAXIMO_NA_EDICAO, POR_SECAO_NA_EDICAO_DA_CIDADE, edicaoDaSemana } from "@/domain/edicao/edicao"
import { type Result, falha, ok } from "@/domain/shared/result"
import type { Relogio } from "../../ports/sistema"
import type { AnuncioPublicoDTO, ClassificadosQuery } from "../../queries/consultas"

export interface SecaoDaEdicao {
  id: string
  nome: string
  slug: string
  /** Anúncios no ar na cidade. */
  total: number
}

export interface EdicaoMontada {
  edicao: EdicaoDaSemana
  /** A seção escolhida; null na edição da cidade inteira. */
  secao: SecaoDaEdicao | null
  /** As seções com anúncio no ar na cidade, na ordem do caderno: a escolha de seção da página. */
  secoes: SecaoDaEdicao[]
  /** Anúncios no ar na cidade, ou na seção escolhida (pode passar do que a edição leva). */
  total: number
  /** RN-290 e RN-292: os que entram na edição, na ordem do caderno, até 60. */
  anuncios: AnuncioPublicoDTO[]
}

/** RN-296: nada fica guardado; a edição sai do que está no ar agora. */
export class MontarEdicaoDaSemanaUseCase {
  constructor(
    private readonly classificados: Pick<ClassificadosQuery, "categoriasAtivas" | "contagemPorCategoria" | "primeirosPorSecao" | "anunciosDaCategoria">,
    private readonly relogio: Relogio,
  ) {}

  async executar(p: { cidadeCodigo: number; secaoSlug?: string | null }): Promise<Result<EdicaoMontada>> {
    const agora = this.relogio.agora()
    const [categorias, contagem] = await Promise.all([this.classificados.categoriasAtivas(), this.classificados.contagemPorCategoria(p.cidadeCodigo, agora)])
    const secoes: SecaoDaEdicao[] = categorias
      .filter((c) => (contagem[c.id] ?? 0) > 0)
      .map((c) => ({ id: c.id, nome: c.nome, slug: c.slug, total: contagem[c.id] ?? 0 }))
    const edicao = edicaoDaSemana(agora)

    if (p.secaoSlug) {
      // RN-295: seção que não existe (ou desativada) não tem edição.
      const categoria = categorias.find((c) => c.slug === p.secaoSlug)
      if (!categoria) return falha("NAO_ENCONTRADO", "Seção não encontrada.")
      const total = contagem[categoria.id] ?? 0
      const secao = { id: categoria.id, nome: categoria.nome, slug: categoria.slug, total }
      const anuncios =
        total > 0
          ? (await this.classificados.anunciosDaCategoria({ cidadeCodigo: p.cidadeCodigo, categoriaId: categoria.id, pagina: 1, porPagina: MAXIMO_NA_EDICAO, agora })).itens
          : []
      return ok({ edicao, secao, secoes, total, anuncios: anuncios.slice(0, MAXIMO_NA_EDICAO) })
    }

    // RN-290: as seções na ordem do caderno, até 8 de cada, como a página da cidade; uma consulta por seção (RNF-01).
    const total = secoes.reduce((soma, s) => soma + s.total, 0)
    const porSecao =
      secoes.length > 0
        ? await this.classificados.primeirosPorSecao({ cidadeCodigo: p.cidadeCodigo, categoriaIds: secoes.map((s) => s.id), limite: POR_SECAO_NA_EDICAO_DA_CIDADE, agora })
        : {}
    const anuncios = secoes.flatMap((s) => porSecao[s.id] ?? []).slice(0, MAXIMO_NA_EDICAO)
    return ok({ edicao, secao: null, secoes, total, anuncios })
  }
}
