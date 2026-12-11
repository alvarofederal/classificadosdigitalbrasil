// APRESENTAÇÃO — "Visitas do site" no Resumo do Painel (feature 033: RF-341 a RF-343, RN-341, RN-344).

import type { TotaisDoPeriodo } from "@/application/ports/visitas"
import type { ResumoDasVisitasDoSite } from "@/application/use-cases/site/visitas-do-site"
import { GraficoDeVisitas } from "@/components/visitas/grafico-de-visitas"

const NUMERO = new Intl.NumberFormat("pt-BR")
const contar = (n: number, um: string, varios: string) => `${NUMERO.format(n)} ${n === 1 ? um : varios}`
const dataCurta = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}/${dia.slice(0, 4)}`

function Cartao({ titulo, totais }: { titulo: string; totais: TotaisDoPeriodo }) {
  return (
    <li className="cartao p-4">
      <span className="rotulo block text-tinta-suave">{titulo}</span>
      <span className="mt-1 block font-manchete text-4xl leading-none">{NUMERO.format(totais.pessoas)}</span>
      <span className="text-sm">{totais.pessoas === 1 ? "pessoa" : "pessoas"}</span>
      <span className="mt-2 block text-sm">{contar(totais.paginas, "página vista", "páginas vistas")}</span>
      <span className="block text-sm text-tinta-suave">{contar(totais.visitasAAnuncios, "visita a anúncio", "visitas a anúncios")}</span>
    </li>
  )
}

export function VisitasDoSite({ resumo }: { resumo: ResumoDasVisitasDoSite }) {
  return (
    <section aria-labelledby="titulo-visitas" className="flex flex-col gap-3 border-2 border-tinta p-4">
      <h2 id="titulo-visitas" className="font-titulo text-lg font-bold uppercase">
        Visitas do site
      </h2>
      {!resumo.ligada && (
        // RN-344
        <p role="alert" className="border border-perigo px-3 py-2 text-sm text-perigo">
          A contagem está desligada: falta o segredo das visitas (<code>VISITAS_SEGREDO</code>) na Vercel. Sem ele, o site não conta pessoas sem guardar o IP.
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-3">
        <Cartao titulo="Hoje" totais={resumo.hoje} />
        <Cartao titulo="Últimos 7 dias" totais={resumo.semana} />
        <Cartao titulo="Últimos 30 dias" totais={resumo.mes} />
      </ul>
      <div className="flex flex-col gap-1">
        <span className="rotulo text-tinta-suave">Páginas vistas por dia, nos últimos 30 dias</span>
        <GraficoDeVisitas dias={resumo.dias} maiorDia={resumo.maiorDia} altura={110} rotulo="Páginas vistas por dia, nos últimos 30 dias" comPessoas comDatas />
      </div>
      <p className="text-xs text-tinta-suave">
        {resumo.desde ? `Contando desde ${dataCurta(resumo.desde)}. ` : "A contagem começa na primeira visita depois da publicação. "}
        Pessoa é o mesmo aparelho e navegador: quem abre 10 páginas no dia conta 1 pessoa e 10 páginas. Não contam robôs, prévias de link nem você logado
        como administrador. As visitas a anúncios são as da página de cada anúncio.
      </p>
    </section>
  )
}
