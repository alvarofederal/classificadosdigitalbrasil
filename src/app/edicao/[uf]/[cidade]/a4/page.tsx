// APRESENTAÇÃO — a Edição da semana em A4, para imprimir (feature 028: RF-291; RN-290, RN-292 a RN-295).
// Para o mural da padaria, da igreja e do condomínio: as caixas do caderno em 3 colunas e o QR Code do caderno no site.

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Fragment } from "react"
import type { AnuncioPublicoDTO } from "@/application/queries/consultas"
import { BotaoImprimir } from "@/app/cartaz/[codigo]/botao-imprimir"
import { TarjaSecao } from "@/components/jornal/caderno"
import { CaixaAnuncio } from "@/components/jornal/caixa-anuncio"
import { tituloDaEdicao } from "@/domain/edicao/edicao"
import { planoTemDestaque } from "@/domain/plano/plano"
import { container } from "@/infrastructure/container"
import { precoInicial } from "@/lib/planos"
import { qrCodeEmDataUrl } from "@/lib/qrcode"
import { edicaoDoEndereco } from "../../../montar-edicao"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Edição da semana para imprimir", robots: { index: false } }

type Props = { params: Promise<{ uf: string; cidade: string }>; searchParams: Promise<{ secao?: string | string[] }> }

export default async function EdicaoEmA4({ params, searchParams }: Props) {
  const { uf, cidade } = await params
  const montada = await edicaoDoEndereco(uf, cidade, (await searchParams).secao)
  // RN-295: sem anúncio no ar não há A4.
  if (!montada || montada.anuncios.length === 0) notFound()
  const [qr, planos] = await Promise.all([qrCodeEmDataUrl(montada.linkDoCaderno, 480), container().classificados.planosAVenda()])
  const lugar = `${montada.cidade.nome}/${montada.cidade.uf}`
  const grupos = porSecao(montada.anuncios)

  return (
    <main className="mx-auto flex min-h-dvh max-w-[210mm] flex-col bg-white p-6 print:p-0">
      <style>{"@page { size: A4; margin: 10mm } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact } }"}</style>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-sm">Imprima em A4 e cole no mural. O QR Code abre o caderno no site, com as fotos e o contato.</p>
        <div className="flex gap-2">
          <Link href={montada.caminhoDaEdicao} className="botao botao-vazado botao-pequeno">
            Voltar
          </Link>
          <BotaoImprimir rotulo="Imprimir" />
        </div>
      </div>

      <header>
        <p className="text-center font-manchete text-[3.4rem] uppercase leading-none">Classificados</p>
        <div className="mt-1 flex justify-between border-y border-tinta py-0.5 font-titulo text-xs font-semibold uppercase tracking-[0.2em]">
          <span>Digitais do Brasil</span>
          <span>{lugar}</span>
        </div>
        <p className="mt-1 text-center font-titulo text-xs font-semibold uppercase tracking-[0.15em]">{tituloDaEdicao(montada.edicao)}</p>
      </header>

      <div className="colunas-jornal mt-3 columns-3">
        {grupos.map(([secao, anuncios]) => (
          <Fragment key={secao}>
            {anuncios.map((anuncio, i) => (
              // A tarja da seção fica presa ao primeiro anúncio, para não sobrar sozinha no pé da coluna.
              <div key={anuncio.id}>
                {i === 0 && <TarjaSecao>{secao}</TarjaSecao>}
                <CaixaAnuncio conteudo={anuncio} destaque={planoTemDestaque(anuncio.planoCodigo)} />
              </div>
            ))}
          </Fragment>
        ))}
      </div>

      {/* RN-294: o QR Code e o link levam ao caderno da cidade ou da seção. */}
      <footer className="mt-auto flex items-center justify-center gap-6 border-t-2 border-tinta pt-4" style={{ breakInside: "avoid" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="QR Code do caderno" width={130} height={130} />
        <div>
          <p className="font-titulo text-lg font-bold uppercase">Aponte a câmera do celular</p>
          <p>para ver as fotos e falar com os anunciantes</p>
          <p className="mt-1 font-mono text-sm">{montada.linkDoCaderno.replace(/^https?:\/\//, "")}</p>
          <p className="mt-2 font-titulo text-sm font-semibold uppercase">Anuncie a partir de {precoInicial(planos)}</p>
        </div>
      </footer>
    </main>
  )
}

/** Os anúncios já vêm na ordem do caderno, seção por seção (RN-290): junta os vizinhos da mesma seção. */
function porSecao(anuncios: AnuncioPublicoDTO[]): Array<[string, AnuncioPublicoDTO[]]> {
  const grupos: Array<[string, AnuncioPublicoDTO[]]> = []
  for (const anuncio of anuncios) {
    const ultimo = grupos[grupos.length - 1]
    if (ultimo && ultimo[0] === anuncio.categoriaNome) ultimo[1].push(anuncio)
    else grupos.push([anuncio.categoriaNome, [anuncio]])
  }
  return grupos
}
