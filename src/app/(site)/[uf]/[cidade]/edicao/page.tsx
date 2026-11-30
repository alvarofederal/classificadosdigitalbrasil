// APRESENTAÇÃO — a página da Edição da semana de uma cidade (feature 028: RF-290 a RF-293; RN-290 a RN-295).
// Imagens para grupos e para o status, A4 para imprimir e texto pronto, da cidade inteira ou de uma seção.

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { edicaoDoEndereco } from "@/app/edicao/montar-edicao"
import { ANUNCIOS_POR_IMAGEM, type FormatoDaEdicao, emPartes, nomeDoArquivoDaEdicao, textoDaEdicao, tituloDaEdicao } from "@/domain/edicao/edicao"
import { container } from "@/infrastructure/container"
import { plural } from "@/lib/formatadores"
import { precoInicial } from "@/lib/planos"
import { caminhoDaCidade } from "@/lib/site"
import { cidadeDoEndereco } from "../../../localizar"
import { type ImagemDaEdicao, ImagensDaEdicao, TextoDaEdicao } from "./pecas-da-edicao"

type Props = { params: Promise<{ uf: string; cidade: string }>; searchParams: Promise<{ secao?: string | string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { uf, cidade: slug } = await params
  const cidade = cidadeDoEndereco(uf, slug)
  // O conteúdo é o do caderno, que já está no Google: a página da edição é uma ferramenta, fora da busca.
  return { title: `Edição da semana de ${cidade.nome}/${cidade.uf}`, robots: { index: false } }
}

export default async function PaginaDaEdicao({ params, searchParams }: Props) {
  const { uf, cidade: slug } = await params
  const montada = await edicaoDoEndereco(uf, slug, (await searchParams).secao)
  if (!montada) notFound()
  const { cidade, secao, secoes, anuncios, edicao } = montada
  const lugar = `${cidade.nome}/${cidade.uf}`
  const planos = await container().classificados.planosAVenda()
  const paraAnunciar = `a partir de ${precoInicial(planos)}`
  const texto = textoDaEdicao({
    cidade: lugar,
    edicao,
    secao: secao?.nome ?? null,
    total: montada.total,
    secoes: secoes.map(({ nome, total }) => ({ nome, total })),
    link: montada.linkDoCaderno,
    precoParaAnunciar: paraAnunciar,
  })
  const imagens = (formato: FormatoDaEdicao): ImagemDaEdicao[] => {
    const partes = emPartes(anuncios, ANUNCIOS_POR_IMAGEM[formato])
    return partes.map((_, i) => ({
      url: `${montada.raizDosArquivos}/${formato}-${i + 1}.png${montada.consulta}`,
      nome: nomeDoArquivoDaEdicao({ cidadeSlug: cidade.slug, secaoSlug: secao?.slug ?? null, numero: edicao.numero, formato, parte: i + 1 }),
      rotulo: partes.length > 1 ? `Parte ${i + 1} de ${partes.length}` : "Edição inteira",
    }))
  }
  const paraGrupos = imagens("grupo")
  const paraStatus = imagens("status")
  const edicaoDaCidade = `${caminhoDaCidade(cidade)}/edicao`
  const anunciar = `/minha-conta/anuncios/novo?uf=${cidade.uf}&cidade=${cidade.codigo}${secao ? `&categoria=${secao.id}` : ""}`
  const totalDaCidade = secoes.reduce((soma, s) => soma + s.total, 0)

  return (
    <div className="flex flex-col gap-5 pt-3 pb-8">
      <div className="border-b-2 border-tinta pb-3">
        <Link href={montada.caminhoDoCaderno} className="font-titulo text-xs uppercase tracking-wider underline">
          ← Caderno de {secao ? `${secao.nome} em ` : ""}
          {lugar}
        </Link>
        <h1 className="mt-1 font-titulo text-2xl font-bold uppercase sm:text-3xl">Edição da semana</h1>
        <p className="font-titulo text-sm font-semibold uppercase tracking-wider">
          {lugar}
          {secao ? ` · ${secao.nome}` : ""} · {tituloDaEdicao(edicao)}
        </p>
        <p className="mt-2 max-w-3xl text-sm">
          Os anúncios no ar em {lugar} numa página de jornal, para mandar nos grupos, pôr no status e imprimir. Cada domingo começa uma edição nova, e ela mostra
          sempre o que está no ar na hora.
        </p>
      </div>

      {secoes.length > 0 && (
        <nav aria-label="Seção da edição" className="flex flex-wrap gap-2 text-sm">
          <Link href={edicaoDaCidade} aria-current={!secao ? "page" : undefined} className={!secao ? "border border-tinta px-2 py-0.5 font-bold" : "px-2 py-0.5 underline"}>
            Todas as seções ({totalDaCidade})
          </Link>
          {secoes.map((s) => (
            <Link
              key={s.id}
              href={`${edicaoDaCidade}?secao=${encodeURIComponent(s.slug)}`}
              aria-current={secao?.id === s.id ? "page" : undefined}
              className={secao?.id === s.id ? "border border-tinta px-2 py-0.5 font-bold" : "px-2 py-0.5 underline"}
            >
              {s.nome} ({s.total})
            </Link>
          ))}
        </nav>
      )}

      {anuncios.length === 0 ? (
        // RN-295: sem anúncio no ar, nada para baixar; a chamada é para anunciar.
        <div className="border border-tinta p-4">
          <p className="font-titulo font-bold uppercase">Ainda não há anúncios no ar {secao ? `em ${secao.nome} de ${lugar}` : `em ${lugar}`}.</p>
          <p className="mt-1 text-sm">A edição sai assim que o primeiro anúncio entrar no ar. Anuncie {paraAnunciar}.</p>
          <Link href={anunciar} className="botao botao-pequeno mt-3">
            Anunciar
          </Link>
        </div>
      ) : (
        <>
          {montada.total > anuncios.length && (
            <p className="border-l-4 border-tinta pl-3 text-sm">
              {secao
                ? `A edição leva os ${anuncios.length} primeiros dos ${montada.total} anúncios de ${secao.nome}, na ordem do caderno.`
                : `A edição da cidade leva até 8 anúncios de cada seção (${plural(anuncios.length, "anúncio", "anúncios")} dos ${montada.total} no ar). Para todos os de uma seção, escolha a seção acima.`}
            </p>
          )}

          <section aria-labelledby="titulo-grupos" className="flex flex-col gap-2">
            <h2 id="titulo-grupos" className="tarja-secao">
              Imagens para grupos
            </h2>
            <p className="text-sm">
              Em pé, do tamanho que o WhatsApp mostra grande.
              {paraGrupos.length > 1 ? ` A edição sai em ${paraGrupos.length} partes: mande todas, na ordem.` : ""}
            </p>
            <ImagensDaEdicao imagens={paraGrupos} texto={texto} vertical={false} />
          </section>

          <section aria-labelledby="titulo-status" className="flex flex-col gap-2">
            <h2 id="titulo-status" className="tarja-secao">
              Imagens para o status
            </h2>
            <p className="text-sm">
              Do tamanho da tela do celular, para o status do WhatsApp e os stories.
              {paraStatus.length > 1 ? ` São ${paraStatus.length} partes.` : ""}
            </p>
            <ImagensDaEdicao imagens={paraStatus} texto={texto} vertical />
          </section>

          <section aria-labelledby="titulo-a4" className="flex flex-col gap-2">
            <h2 id="titulo-a4" className="tarja-secao">
              Para imprimir
            </h2>
            <p className="text-sm">Uma folha A4 para o mural da padaria, da igreja ou do condomínio. O QR Code abre o caderno no site.</p>
            <Link href={`${montada.raizDosArquivos}/a4${montada.consulta}`} target="_blank" className="botao botao-vazado botao-pequeno self-start">
              Abrir o A4 para imprimir
            </Link>
          </section>

          <section aria-labelledby="titulo-texto" className="flex flex-col gap-2">
            <h2 id="titulo-texto" className="tarja-secao">
              Texto pronto
            </h2>
            <p className="text-sm">Para mandar junto com as imagens.</p>
            <TextoDaEdicao texto={texto} />
          </section>
        </>
      )}
    </div>
  )
}
