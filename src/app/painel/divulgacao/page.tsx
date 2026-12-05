// APRESENTAÇÃO — Painel → Divulgação: logos, imagens para as redes e textos prontos (feature 030: RF-310 a RF-316; feature 031).

import type { Metadata } from "next"
import { Faixa } from "@/components/jornal/pecas"
import { container } from "@/infrastructure/container"
import { GRUPOS_DA_MARCA, TODAS_AS_PECAS, arquivoNoFormato, dadosDaMarca, textosProntos } from "@/lib/marca"
import { exigirPerfil } from "@/lib/sessao"
import { urlDoSite } from "@/lib/site"
import { type ImagemDaMarca, PecasDaMarca, TextoProntoDaMarca } from "./pecas-da-marca"

export const metadata: Metadata = { title: "Divulgação", robots: { index: false } }

export default async function Divulgacao() {
  await exigirPerfil("ADMIN")
  const planos = await container()
    .classificados.planosAVenda()
    .catch(() => [])
  const dados = dadosDaMarca(urlDoSite(), planos)
  const textos = textosProntos(dados)
  // Depois de um deploy, o desenho pode mudar: a versão no endereço não deixa o navegador mostrar a imagem antiga do cache.
  const versao = (process.env.VERCEL_GIT_COMMIT_SHA ?? "local").slice(0, 7)
  const imagensDo = (grupo: string): ImagemDaMarca[] =>
    TODAS_AS_PECAS.filter((p) => p.grupo === grupo).map((p) => ({
      url: `/marca/${p.arquivo}?v=${versao}`,
      nome: `classificados-${p.arquivo}`,
      rotulo: p.rotulo,
      largura: p.largura,
      altura: p.altura,
      transparente: p.desenho.tipo === "nome-redondo" || p.desenho.tipo === "sigla-redonda",
      urlSvg: `/marca/${arquivoNoFormato(p, "svg")}?v=${versao}`,
      nomeSvg: `classificados-${arquivoNoFormato(p, "svg")}`,
    }))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Faixa como="h1">Divulgação</Faixa>
        <p className="max-w-3xl text-sm">
          Logos e imagens do site no tamanho de cada rede, com o endereço <strong>{dados.endereco}</strong> e o preço que está à venda agora (
          {dados.preco} por {dados.dias} dias). Os textos prontos ficam no fim da página.
        </p>
        <p className="max-w-3xl text-sm">
          <strong>Baixar</strong> dá o PNG, para postar. <strong>Vetor</strong> dá o SVG: o desenho não perde qualidade em nenhum tamanho, para gráfica,
          faixa, adesivo e banner grande.
        </p>
        <nav aria-label="Grupos" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {GRUPOS_DA_MARCA.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="underline">
              {g.titulo}
            </a>
          ))}
          <a href="#textos" className="underline">
            Textos prontos
          </a>
        </nav>
      </div>

      {GRUPOS_DA_MARCA.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`titulo-${g.id}`} className="flex scroll-mt-4 flex-col gap-2">
          <h2 id={`titulo-${g.id}`} className="tarja-secao">
            {g.titulo}
          </h2>
          <p className="text-sm">{g.explicacao}</p>
          <PecasDaMarca imagens={imagensDo(g.id)} />
        </section>
      ))}

      <section id="textos" aria-labelledby="titulo-textos" className="flex scroll-mt-4 flex-col gap-3">
        <h2 id="titulo-textos" className="tarja-secao">
          Textos prontos
        </h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {textos.map((t) => (
            <TextoProntoDaMarca key={t.id} {...t} />
          ))}
        </div>
      </section>
    </div>
  )
}
