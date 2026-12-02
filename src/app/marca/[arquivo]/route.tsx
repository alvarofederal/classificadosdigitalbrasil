// APRESENTAÇÃO — as imagens das peças da marca (feature 030: RF-311 a RF-314; RN-310, RN-314; ADR-32).
// Endereço público, sem dado de ninguém; o cache de 1 hora poupa o servidor e deixa o preço lido na hora (RN-310).

import { ImageResponse } from "next/og"
import { container } from "@/infrastructure/container"
import { dadosDaMarca, pecaDoArquivo } from "@/lib/marca"
import { carregarFonte } from "@/lib/og"
import { qrCodeEmDataUrl } from "@/lib/qrcode"
import { urlDoSite } from "@/lib/site"
import { LETRAS_DA_MARCA, desenhar, levaQr } from "../desenhos"

export const dynamic = "force-dynamic"

type Params = { params: Promise<{ arquivo: string }> }

export async function GET(_requisicao: Request, { params }: Params) {
  const { arquivo } = await params
  const peca = pecaDoArquivo(arquivo)
  // RN-314: fora do catálogo, não há imagem.
  if (!peca) return new Response("Não encontrado.", { status: 404 })

  const planos = await container()
    .classificados.planosAVenda()
    .catch(() => [])
  const dados = dadosDaMarca(urlDoSite(), planos)
  const [anton, oswald, serif, qr] = await Promise.all([
    carregarFonte("Anton", LETRAS_DA_MARCA),
    carregarFonte("Oswald:wght@600", LETRAS_DA_MARCA),
    carregarFonte("PT+Serif", LETRAS_DA_MARCA),
    levaQr(peca) ? qrCodeEmDataUrl(dados.url, 400) : Promise.resolve(null),
  ])
  const fontes = [
    ...(anton ? [{ name: "Anton", data: anton, style: "normal" as const, weight: 400 as const }] : []),
    ...(oswald ? [{ name: "Oswald", data: oswald, style: "normal" as const, weight: 600 as const }] : []),
    ...(serif ? [{ name: "PT Serif", data: serif, style: "normal" as const, weight: 400 as const }] : []),
  ]

  return new ImageResponse(desenhar(peca, dados, qr), {
    width: peca.largura,
    height: peca.altura,
    fonts: fontes,
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  })
}
