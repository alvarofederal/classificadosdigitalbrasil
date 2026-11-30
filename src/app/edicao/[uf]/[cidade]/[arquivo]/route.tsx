// APRESENTAÇÃO — imagens da Edição da semana (feature 028: RF-291; RN-292 a RN-294).
// grupo-N.png (1080 × 1350, em pé) para grupos; status-N.png (1080 × 1920) para o status do WhatsApp.
// Mesma técnica do kit de divulgação (feature 020): next/og, fontes do Google só com as letras usadas.

import { ImageResponse } from "next/og"
import type { AnuncioPublicoDTO } from "@/application/queries/consultas"
import { resumir } from "@/domain/anuncio/divulgacao"
import { ultimoPrecoRiscado } from "@/domain/anuncio/precos-anteriores"
import { ANUNCIOS_POR_IMAGEM, arquivoDaEdicao, emPartes, tituloDaEdicao } from "@/domain/edicao/edicao"
import { planoTemDestaque } from "@/domain/plano/plano"
import { container } from "@/infrastructure/container"
import { formatarReais } from "@/lib/formatadores"
import { carregarFonte } from "@/lib/og"
import { precoInicial } from "@/lib/planos"
import { qrCodeEmDataUrl } from "@/lib/qrcode"
import { edicaoDoEndereco } from "../../../montar-edicao"

export const dynamic = "force-dynamic"

const TINTA = "#111111"
/** O preço anterior riscado, mais claro que a tinta (feature 026). */
const SUAVE = "#555555"

/**
 * RN-292: 6 anúncios (3 linhas de 2) para grupos e 8 (4 linhas de 2) para o status.
 * `corpo` é a altura que sobra para as caixas, medida nas imagens em 2026-11-30; a tarja da seção tira `tarja`.
 */
const FORMATOS = {
  grupo: { largura: 1080, altura: 1350, linhas: 3, corpo: 883, tarja: 65 },
  status: { largura: 1080, altura: 1920, linhas: 4, corpo: 1304, tarja: 75 },
} as const

const LARGURA_UTIL = 1080 - 2 * 44
const VAO = 14
/** Moldura (2 + 2) e margem interna (16 + 16) da caixa, na largura; na altura, a margem é 12 + 12. */
const DENTRO_DA_CAIXA = { largura: 36, altura: 28 }
const LETRA = { secao: 18, titulo: 34, texto: 24, preco: 42, antes: 26 }

type Params = { params: Promise<{ uf: string; cidade: string; arquivo: string }> }

export async function GET(requisicao: Request, { params }: Params) {
  const { uf, cidade: cidadeParam, arquivo } = await params
  const pedido = arquivoDaEdicao(arquivo)
  if (!pedido) return new Response("Não encontrado.", { status: 404 })
  const secaoParam = new URL(requisicao.url).searchParams.get("secao") ?? undefined
  const montada = await edicaoDoEndereco(uf, cidadeParam, secaoParam)
  if (!montada) return new Response("Não encontrado.", { status: 404 })
  const partes = emPartes(montada.anuncios, ANUNCIOS_POR_IMAGEM[pedido.formato])
  const itens = partes[pedido.parte - 1]
  // RN-295: sem anúncio não há imagem; parte que não existe também não.
  if (!itens) return new Response("Não encontrado.", { status: 404 })

  const formato = FORMATOS[pedido.formato]
  const vertical = pedido.formato === "status"
  const planos = await container().classificados.planosAVenda()
  const paraAnunciar = `a partir de ${precoInicial(planos)}`
  const secao = montada.secao?.nome.toUpperCase() ?? null

  // Caixas de tamanho fixo, em 2 colunas. Se sobram linhas (seção com poucos anúncios), o espaço vira um "Anuncie aqui" só,
  // e o anúncio sozinho na última linha ocupa a largura inteira; sem sobra, ele divide a linha com um "Anuncie aqui" pequeno.
  const linhasDeAnuncios = emLinhas(itens, 2)
  const sobra = formato.linhas - linhasDeAnuncios.length
  const alturaDaLinha = (formato.corpo - (secao ? formato.tarja : 0) - (formato.linhas - 1) * VAO) / formato.linhas

  const lugar = `${montada.cidade.nome.toUpperCase()}/${montada.cidade.uf}`
  const titulo = tituloDaEdicao(montada.edicao).toUpperCase()
  const parte = partes.length > 1 ? `PARTE ${pedido.parte} DE ${partes.length}` : ""
  // RN-294: o caderno da cidade ou da seção, sem o "https://".
  const link = montada.linkDoCaderno.replace(/^https?:\/\//, "")
  const qr = await qrCodeEmDataUrl(montada.linkDoCaderno, vertical ? 380 : 300)

  // RN-293: só o que a página pública mostra; o preço anterior riscado é o último maior que o atual (RF-273).
  const conteudo = (a: AnuncioPublicoDTO, larguraInteira: boolean) => {
    const antes = ultimoPrecoRiscado(a.precosAnteriores, a.precoCentavos)
    const preco = a.precoCentavos !== null ? formatarReais(a.precoCentavos) : null
    const largura = (larguraInteira ? LARGURA_UTIL : (LARGURA_UTIL - VAO) / 2) - DENTRO_DA_CAIXA.largura
    const tituloCurto = resumir(a.titulo, 60).toUpperCase()
    return {
      anuncio: a,
      titulo: tituloCurto,
      texto: resumir(a.texto, letrasQueCabem({ largura, altura: alturaDaLinha, titulo: tituloCurto, comSecao: !secao, comPreco: preco !== null })),
      preco,
      antes: antes !== null ? formatarReais(antes) : null,
    }
  }
  const grade = linhasDeAnuncios.map((linha) => linha.map((a) => conteudo(a, linha.length === 1 && sobra > 0)))
  const todos = grade.flat()

  const [manchete, corpo] = await Promise.all([
    carregarFonte("Anton", `CLASSIFICADOSANUNCIE AQUI${secao ?? ""}${todos.map((c) => `${c.titulo}${c.preco ?? ""}${c.antes ?? ""}`).join("")}`),
    carregarFonte(
      "PT+Serif",
      `DIGITAIS DO BRASIL${lugar}${titulo}${parte}${paraAnunciar}Seu anúncio nesta página e no siteFotos e contato: aponte a câmera ou acesse${link}${todos.map((c) => `${c.anuncio.categoriaNome.toUpperCase()}${c.texto}`).join("")}`,
    ),
  ])
  const ANTON = manchete ? "Anton" : undefined
  const fontes = [
    ...(manchete ? [{ name: "Anton", data: manchete, style: "normal" as const, weight: 400 as const }] : []),
    ...(corpo ? [{ name: "PT Serif", data: corpo, style: "normal" as const, weight: 400 as const }] : []),
  ]

  const cabecalho = (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "center", fontSize: vertical ? 150 : 104, fontFamily: ANTON, lineHeight: 1 }}>CLASSIFICADOS</div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: `4px solid ${TINTA}`,
          borderBottom: `2px solid ${TINTA}`,
          marginTop: 10,
          padding: "6px 0",
          fontSize: vertical ? 28 : 24,
          letterSpacing: 3,
        }}
      >
        <span>DIGITAIS DO BRASIL</span>
        <span>{lugar}</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: vertical ? 26 : 22, letterSpacing: 2 }}>
        <span>{titulo}</span>
        <span>{parte}</span>
      </div>
      {secao && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 12, background: TINTA, color: "#fff", fontFamily: ANTON, fontSize: vertical ? 48 : 40, padding: "4px 12px", lineHeight: 1.15 }}>
          {secao}
        </div>
      )}
    </div>
  )

  const caixaDoAnuncio = (c: ReturnType<typeof conteudo>) => (
    <div
      key={c.anuncio.id}
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        flexBasis: 0,
        gap: 6,
        overflow: "hidden",
        // RN-52: Destaque e Vitrine com a moldura mais grossa, como no caderno.
        border: `${planoTemDestaque(c.anuncio.planoCodigo) ? 5 : 2}px solid ${TINTA}`,
        padding: "12px 16px",
      }}
    >
      {!secao && <div style={{ display: "flex", flexShrink: 0, fontSize: LETRA.secao, letterSpacing: 2 }}>{c.anuncio.categoriaNome.toUpperCase()}</div>}
      <div style={{ display: "flex", flexShrink: 0, fontFamily: ANTON, fontSize: LETRA.titulo, lineHeight: 1.1 }}>{c.titulo}</div>
      {/* Se o texto passar da conta, quem perde espaço é ele, nunca o preço. */}
      <div style={{ display: "flex", flexShrink: 1, overflow: "hidden", fontSize: LETRA.texto, lineHeight: 1.3 }}>{c.texto}</div>
      {c.preco && (
        <div style={{ display: "flex", flexShrink: 0, flexWrap: "wrap", alignItems: "center", gap: 14, marginTop: "auto", fontFamily: ANTON, fontSize: LETRA.preco, lineHeight: 1.1 }}>
          {c.antes && <span style={{ fontSize: LETRA.antes, color: SUAVE, textDecoration: "line-through" }}>{c.antes}</span>}
          <span>{c.preco}</span>
        </div>
      )}
    </div>
  )

  const anuncieAqui = (chave: string, grande: boolean, linhas = 1) => (
    <div
      key={chave}
      style={{
        display: "flex",
        flexDirection: "column",
        flex: linhas,
        flexBasis: 0,
        alignItems: "center",
        justifyContent: "center",
        gap: grande ? 18 : 10,
        border: `2px solid ${TINTA}`,
        padding: "12px 16px",
      }}
    >
      <div style={{ display: "flex", fontFamily: ANTON, fontSize: grande ? 96 : 46, lineHeight: 1 }}>ANUNCIE AQUI</div>
      {grande && <div style={{ display: "flex", fontSize: 32 }}>Seu anúncio nesta página e no site</div>}
      <div style={{ display: "flex", fontSize: grande ? 32 : LETRA.texto, textAlign: "center" }}>{paraAnunciar}</div>
    </div>
  )

  const corpoDaEdicao = (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: VAO }}>
      {grade.map((linha, i) => (
        <div key={i} style={{ display: "flex", flex: 1, flexBasis: 0, gap: VAO }}>
          {linha.map(caixaDoAnuncio)}
          {linha.length === 1 && sobra === 0 && anuncieAqui(`vazio-${i}`, false)}
        </div>
      ))}
      {sobra > 0 && (
        <div style={{ display: "flex", flex: sobra, flexBasis: 0 }}>
          {anuncieAqui("sobra", true)}
        </div>
      )}
    </div>
  )

  const ladoDoQr = vertical ? 190 : 150
  const rodape = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, borderTop: `3px solid ${TINTA}`, paddingTop: 12 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qr} alt="" width={ladoDoQr} height={ladoDoQr} />
      <div style={{ display: "flex", flexDirection: "column", maxWidth: LARGURA_UTIL - ladoDoQr - 24 }}>
        <div style={{ display: "flex", fontSize: vertical ? 30 : 26 }}>Fotos e contato: aponte a câmera ou acesse</div>
        <div style={{ display: "flex", fontSize: 26 }}>{link}</div>
      </div>
    </div>
  )

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          color: TINTA,
          padding: vertical ? "56px 44px 48px" : "36px 44px 30px",
          fontFamily: corpo ? "PT Serif" : undefined,
          gap: vertical ? 24 : 16,
        }}
      >
        {cabecalho}
        {corpoDaEdicao}
        {rodape}
      </div>
    ),
    {
      width: formato.largura,
      height: formato.altura,
      fonts: fontes.length > 0 ? fontes : undefined,
      // A edição muda a cada anúncio que entra ou sai: cache curto.
      headers: { "Cache-Control": "public, max-age=300" },
    },
  )
}

/**
 * Quantas letras do texto cabem na caixa, pela conta da largura média das letras (PT Serif ≈ 0,47 da altura; Anton ≈ 0,45).
 * Fica um pouco abaixo do que cabe, para o texto terminar nas reticências e não cortado no meio da linha.
 */
function letrasQueCabem(p: { largura: number; altura: number; titulo: string; comSecao: boolean; comPreco: boolean }): number {
  const linhasDoTitulo = Math.min(2, Math.ceil(p.titulo.length / (p.largura / (LETRA.titulo * 0.45))))
  const ocupado =
    DENTRO_DA_CAIXA.altura +
    (p.comSecao ? LETRA.secao * 1.2 + 6 : 0) +
    linhasDoTitulo * LETRA.titulo * 1.1 +
    6 +
    (p.comPreco ? LETRA.preco * 1.1 + 6 : 0)
  const linhas = Math.max(1, Math.floor((p.altura - ocupado) / (LETRA.texto * 1.3)))
  const porLinha = Math.floor(p.largura / (LETRA.texto * 0.47))
  return Math.max(40, Math.floor(linhas * porLinha * 0.85))
}

function emLinhas<T>(itens: T[], porLinha: number): T[][] {
  const linhas: T[][] = []
  for (let i = 0; i < itens.length; i += porLinha) linhas.push(itens.slice(i, i + porLinha))
  return linhas
}
