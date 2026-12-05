// APRESENTAÇÃO — as imagens das peças da marca (feature 030: RF-311 a RF-314, RF-316; feature 031: RF-320 a RF-324; ADR-32).
// Endereço público, sem dado de ninguém; o cache de 1 hora poupa o servidor e deixa o preço lido na hora (RN-310).
// `.png` sai pelo next/og; `.svg` pelo Satori, que o next/og usa por dentro, com as letras viradas em desenho (vetor).

import { ImageResponse } from "next/og"
import satori from "satori"
import { container } from "@/infrastructure/container"
import { dadosDaMarca, pedidoDaMarca } from "@/lib/marca"
import { carregarFonte } from "@/lib/og"
import { qrCodeEmDataUrl, qrCodeEmSvgDataUrl } from "@/lib/qrcode"
import { urlDoSite } from "@/lib/site"
import { LETRAS_DA_MARCA, desenhar, enderecoDoQr } from "../desenhos"

export const dynamic = "force-dynamic"

const CACHE = "public, max-age=3600, s-maxage=3600"

type Params = { params: Promise<{ arquivo: string }> }

export async function GET(_requisicao: Request, { params }: Params) {
  const { arquivo } = await params
  const pedido = pedidoDaMarca(arquivo)
  // RN-314: fora do catálogo, não há imagem.
  if (!pedido) return new Response("Não encontrado.", { status: 404 })
  const { peca, formato } = pedido

  // RN-310 e RN-321: o preço e as seções do caderno, lidos na hora; sem banco, os valores iniciais.
  const c = container()
  const [planos, secoes] = await Promise.all([c.classificados.planosAVenda().catch(() => []), c.classificados.categoriasAtivas().catch(() => [])])
  const dados = dadosDaMarca(urlDoSite(), planos, secoes)
  // RN-320: cada peça diz para onde o QR leva; nas de imprimir, o QR sai maior, para não borrar no papel.
  const destino = enderecoDoQr(peca, dados)
  const ladoDoQr = peca.largura > 2000 ? 1000 : 400
  const qrDoFormato = destino ? (formato === "svg" ? qrCodeEmSvgDataUrl(destino) : qrCodeEmDataUrl(destino, ladoDoQr)) : Promise.resolve(null)
  const [anton, oswald, serif, qr] = await Promise.all([
    carregarFonte("Anton", LETRAS_DA_MARCA),
    carregarFonte("Oswald:wght@600", LETRAS_DA_MARCA),
    carregarFonte("PT+Serif", LETRAS_DA_MARCA),
    qrDoFormato,
  ])
  const fontes = [
    ...(anton ? [{ name: "Anton", data: anton, style: "normal" as const, weight: 400 as const }] : []),
    ...(oswald ? [{ name: "Oswald", data: oswald, style: "normal" as const, weight: 600 as const }] : []),
    ...(serif ? [{ name: "PT Serif", data: serif, style: "normal" as const, weight: 400 as const }] : []),
  ]
  const desenho = desenhar(peca, dados, qr)

  if (formato === "svg") {
    // RN-316: sem fonte do Google, o SVG não sai (o Satori precisa de uma); melhor "indisponível" do que um vetor sem letras.
    if (fontes.length === 0) return new Response("Indisponível agora. Tente de novo.", { status: 503, headers: { "Retry-After": "60" } })
    const svg = await satori(desenho, { width: peca.largura, height: peca.altura, fonts: fontes })
    return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": CACHE } })
  }

  return new ImageResponse(desenho, {
    width: peca.largura,
    height: peca.altura,
    fonts: fontes,
    headers: { "Cache-Control": CACHE },
  })
}
