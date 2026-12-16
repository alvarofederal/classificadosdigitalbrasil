// APRESENTAÇÃO — "Meus anúncios" em lista (feature 036: RF-370 a RF-374): o saldo do banco e os convites numa linha (RF-170, RF-250),
// um anúncio por linha com o próximo passo (RF-11, RF-131, RF-140, RF-205), e os vencidos em Expirados (feature 018: RF-180).

import type { Metadata } from "next"
import Link from "next/link"
import { Faixa } from "@/components/jornal/pecas"
import { SecaoDobravel } from "@/components/secao-dobravel"
import type { MeuAnuncioDTO } from "@/application/queries/consultas"
import { type ItemDaLista, organizarLista } from "@/domain/anuncio/lista"
import { MINIMO_PARA_PUBLICAR, type SaldoDoBanco, diasPorExtenso, totalDeDias } from "@/domain/banco/banco-de-dias"
import { convitesDisponiveis } from "@/domain/convite/convite"
import { container } from "@/infrastructure/container"
import { plural } from "@/lib/formatadores"
import { exigirPerfil } from "@/lib/sessao"
import { LinhaDoAnuncio } from "./_componentes/linha-do-anuncio"

export const metadata: Metadata = { title: "Meus anúncios", robots: { index: false } }

export default async function MeusAnuncios({ searchParams }: { searchParams: Promise<{ removido?: string }> }) {
  const usuario = await exigirPerfil("ANUNCIANTE")
  const c = container()
  const agora = c.relogio.agora()
  const [anuncios, saldo, convites, convitesLigados] = await Promise.all([
    c.minhaConta.meusAnuncios(usuario.id),
    c.minhaConta.saldoDoBanco(usuario.id),
    c.minhaConta.convites(usuario.id),
    c.configuracao.convitesLigados(),
  ])
  const visitas = await c.resumirVisitas.daLista(anuncios.filter((a) => a.publicadoEm !== null))
  const removido = (await searchParams).removido === "1"
  const { emAndamento, expirados } = organizarLista(anuncios, agora)

  const linha = ({ anuncio, situacao }: ItemDaLista<MeuAnuncioDTO>) => (
    <LinhaDoAnuncio
      key={anuncio.id}
      anuncio={anuncio}
      situacao={situacao}
      agora={agora}
      cidade={c.localidades.cidade(anuncio.cidadeCodigo)}
      visitas={visitas.get(anuncio.id) ?? null}
    />
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-stretch justify-between gap-3">
        <Faixa como="h1" className="flex flex-1 items-center">
          Meus anúncios
        </Faixa>
        {anuncios.length > 0 && (
          <Link href="/minha-conta/anuncios/novo" className="botao">
            Novo anúncio
          </Link>
        )}
      </div>

      {/* RF-372: o saldo e os convites numa linha; as explicações ficam nas páginas deles. */}
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <Link href="/minha-conta/banco" className="link">
          {totalDeDias(saldo) === 0 ? "Banco de dias: vazio" : `Banco de dias: ${saldo.SIMPLES} sem foto e ${saldo.FOTOS} com foto`}
        </Link>
        {convitesLigados && <LinkDosConvites disponiveis={convitesDisponiveis(convites, agora)} />}
      </div>

      {removido && (
        <p role="status" className="border border-tinta bg-papel-escuro px-3 py-2 text-sm">
          Anúncio removido do caderno.
        </p>
      )}

      {anuncios.length === 0 && <PrimeiroAnuncio saldo={saldo} />}

      {emAndamento.length > 0 && <ul className="border-t border-fio">{emAndamento.map(linha)}</ul>}

      {/* RF-373, RN-373 */}
      {expirados.length > 0 && (
        <div className={emAndamento.length > 0 ? undefined : "border-t border-fio"}>
          <SecaoDobravel id="expirados" idDoTitulo="titulo-expirados" titulo={`Expirados (${expirados.length})`} aberta={emAndamento.length === 0}>
            <p className="text-sm">Renovando, o anúncio volta ao caderno com o mesmo texto e as mesmas fotos.</p>
            <ul className="border-t border-fio/30">{expirados.map(linha)}</ul>
          </SecaoDobravel>
        </div>
      )}
    </div>
  )
}

function LinkDosConvites({ disponiveis }: { disponiveis: number }) {
  return (
    <Link href="/minha-conta/convites" className="link">
      {disponiveis === 0 ? "Convites enviados" : `Convide amigos e ganhe dias (${plural(disponiveis, "convite", "convites")})`}
    </Link>
  )
}

/** RF-374: com dias que dão para publicar, o primeiro anúncio sai sem pagar. */
function PrimeiroAnuncio({ saldo }: { saldo: SaldoDoBanco }) {
  const tipo = saldo.FOTOS >= MINIMO_PARA_PUBLICAR ? "FOTOS" : saldo.SIMPLES >= MINIMO_PARA_PUBLICAR ? "SIMPLES" : null
  return (
    <div className="cartao flex flex-col items-start gap-3 p-5">
      <p className="font-titulo text-xl font-bold uppercase">Você ainda não tem anúncios</p>
      {tipo && <p>Você tem {diasPorExtenso(saldo[tipo], tipo)} no banco. O primeiro anúncio pode sair sem pagar.</p>}
      <Link href="/minha-conta/anuncios/novo" className="botao">
        Criar meu primeiro anúncio
      </Link>
    </div>
  )
}
