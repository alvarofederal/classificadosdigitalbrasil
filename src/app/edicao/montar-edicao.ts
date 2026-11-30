// APRESENTAÇÃO — a Edição da semana a partir do endereço (feature 028: RF-290, RF-292, RN-294, RN-295).
// Usada pela página da edição, pelas imagens e pelo A4: a mesma cidade, a mesma seção e os mesmos anúncios.

import type { EdicaoMontada } from "@/application/use-cases/publico/edicao-da-semana"
import type { Cidade } from "@/domain/localidade/uf"
import { container } from "@/infrastructure/container"
import { caminhoDaCidade, caminhoDaSecao, urlDoSite } from "@/lib/site"
import { cidadeDoEnderecoOuNada } from "../(site)/localizar"

export interface EdicaoDoEndereco extends EdicaoMontada {
  cidade: Cidade
  /** "?secao=veiculos" na edição de uma seção; vazio na da cidade. */
  consulta: string
  /** A página da edição: /df/brasilia/edicao?secao=veiculos */
  caminhoDaEdicao: string
  /** Onde ficam as imagens e o A4: /edicao/df/brasilia */
  raizDosArquivos: string
  /** O caderno da cidade, ou o da seção: /df/brasilia/veiculos */
  caminhoDoCaderno: string
  /** RN-294: o caderno no site, para onde levam o QR Code e o link. */
  linkDoCaderno: string
}

/** null quando a cidade ou a seção não existem (RN-295): quem chama responde "não encontrado". */
export async function edicaoDoEndereco(uf: string, cidadeParam: string, secaoParam?: string | string[]): Promise<EdicaoDoEndereco | null> {
  const cidade = cidadeDoEnderecoOuNada(uf, cidadeParam)
  if (!cidade) return null
  const secaoSlug = typeof secaoParam === "string" && secaoParam.length > 0 ? secaoParam : null
  const r = await container().montarEdicaoDaSemana.executar({ cidadeCodigo: cidade.codigo, secaoSlug })
  if (!r.ok) return null
  const consulta = r.valor.secao ? `?secao=${encodeURIComponent(r.valor.secao.slug)}` : ""
  const caderno = r.valor.secao ? caminhoDaSecao(cidade, r.valor.secao.slug) : caminhoDaCidade(cidade)
  return {
    ...r.valor,
    cidade,
    consulta,
    caminhoDaEdicao: `${caminhoDaCidade(cidade)}/edicao${consulta}`,
    raizDosArquivos: `/edicao${caminhoDaCidade(cidade)}`,
    caminhoDoCaderno: caderno,
    linkDoCaderno: `${urlDoSite()}${caderno}`,
  }
}
