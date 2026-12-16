// APRESENTAÇÃO — um anúncio na lista "Meus anúncios": o que ele é, como está e o próximo passo (feature 036: RF-370, RF-371, RN-371 a RN-374).
// A linha inteira abre o anúncio (o link do título cobre a linha); o botão e a mensagem nova ficam por cima, com o destino deles.

import { Eye, MessageSquare } from "lucide-react"
import Link from "next/link"
import type { MeuAnuncioDTO } from "@/application/queries/consultas"
import type { SituacaoExibida } from "@/domain/anuncio/anuncio"
import { guardadoAte, mensagensAte, mensagensVencidas } from "@/domain/anuncio/guarda"
import { type ProximoPasso, acabando, proximoPasso } from "@/domain/anuncio/lista"
import type { ResumoDeVisitas } from "@/domain/anuncio/visitas"
import { diasRestantes, formatarDia, formatarReais, plural } from "@/lib/formatadores"
import { urlImagem } from "@/lib/imagens"
import { cn } from "@/lib/utils"
import { BotaoAtivarDesativar } from "./botoes-anuncio"
import { SeloSituacao } from "./selo-situacao"

export function LinhaDoAnuncio({
  anuncio,
  situacao,
  agora,
  cidade,
  visitas,
}: {
  anuncio: MeuAnuncioDTO
  situacao: SituacaoExibida
  agora: Date
  cidade: { nome: string; uf: string } | null
  visitas: ResumoDeVisitas | null
}) {
  const endereco = `/minha-conta/anuncios/${anuncio.id}`
  const passo = proximoPasso({ situacao, temPixEmAberto: anuncio.pagamentoPendente !== null, expiraEm: anuncio.expiraEm }, agora)
  const capa = anuncio.fotos[0]
  const noPrazo = situacao === "NO_AR" || situacao === "DESATIVADO"

  return (
    <li className="relative grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-b border-fio/30 py-4 hover:bg-papel-escuro/40 sm:grid-cols-[6rem_minmax(0,1fr)_9rem] sm:gap-x-4 lg:grid-cols-[6rem_minmax(0,1fr)_12rem_9rem]">
      <span className="row-span-3 flex aspect-square w-full items-center justify-center self-start overflow-hidden bg-papel-escuro sm:row-span-2 lg:row-span-1" aria-hidden>
        {capa ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={urlImagem(capa.url, { largura: 192, altura: 192, recorte: true })} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <span className="font-manchete text-3xl uppercase text-tinta-suave sm:text-4xl">{anuncio.titulo.charAt(0)}</span>
        )}
      </span>

      <div className="col-start-2 flex min-w-0 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <SeloSituacao situacao={situacao} />
          {noPrazo && (
            <span className={cn(situacao === "NO_AR" && acabando(anuncio.expiraEm, agora) && "font-bold")}>
              até {formatarDia(anuncio.expiraEm)} ({plural(diasRestantes(anuncio.expiraEm, agora), "dia", "dias")})
            </span>
          )}
          {/* RN-374 */}
          {situacao === "EXPIRADO" && (
            <span>
              em {formatarDia(anuncio.expiraEm)}, guardado até {formatarDia(guardadoAte(anuncio))}
            </span>
          )}
        </p>
        <h3 className="font-titulo text-lg font-bold uppercase leading-tight">
          <Link href={endereco} className="after:absolute after:inset-0 after:content-['']">
            {anuncio.titulo}
          </Link>
        </h3>
        <p className="text-sm text-tinta-suave">
          {[anuncio.precoCentavos !== null ? formatarReais(anuncio.precoCentavos) : null, anuncio.categoriaNome, cidade ? `${cidade.nome}/${cidade.uf}` : anuncio.uf]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      {anuncio.publicadoEm !== null && <Numeros anuncio={anuncio} situacao={situacao} agora={agora} visitas={visitas} endereco={endereco} />}

      {passo && (
        <div className="relative z-10 col-start-2 justify-self-start sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:w-full sm:[&>*]:w-full lg:col-start-4 lg:row-span-1">
          <BotaoDoPasso passo={passo} anuncio={anuncio} endereco={endereco} discreto={passo === "DIVULGAR" || situacao === "EXPIRADO"} />
        </div>
      )}
    </li>
  )
}

/** RF-131: visitas e mensagens; as pessoas e o gráfico ficam na tela do anúncio. */
function Numeros({
  anuncio,
  situacao,
  agora,
  visitas,
  endereco,
}: {
  anuncio: MeuAnuncioDTO
  situacao: SituacaoExibida
  agora: Date
  visitas: ResumoDeVisitas | null
  endereco: string
}) {
  const lerAte = situacao === "EXPIRADO" && anuncio.totalMensagens > 0 && !mensagensVencidas(anuncio, agora) ? mensagensAte(anuncio) : null
  return (
    <div className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm lg:col-start-3 lg:flex-col lg:items-start">
      <span className="inline-flex items-center gap-1.5">
        <Eye className="size-4 shrink-0" aria-hidden />
        <span>
          {plural(visitas?.visitas ?? anuncio.visualizacoes, "visita", "visitas")}
          {visitas !== null && visitas.hoje.visitas > 0 && `, ${visitas.hoje.visitas} hoje`}
        </span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <MessageSquare className="size-4 shrink-0" aria-hidden />
        <span>
          {plural(anuncio.totalMensagens, "mensagem", "mensagens")}
          {lerAte && `, para ler até ${formatarDia(lerAte)}`}
        </span>
        {/* RN-372 */}
        {anuncio.mensagensNaoLidas > 0 && (
          <Link href={`${endereco}#mensagens`} className="faixa relative z-10 px-1.5 text-xs hover:underline">
            {plural(anuncio.mensagensNaoLidas, "nova", "novas")}
          </Link>
        )}
      </span>
    </div>
  )
}

const ROTULO: Record<Exclude<ProximoPasso, "ATIVAR" | "PAGAR">, string> = { PUBLICAR: "Pôr no caderno", RENOVAR: "Renovar", DIVULGAR: "Divulgar" }

function BotaoDoPasso({ passo, anuncio, endereco, discreto }: { passo: ProximoPasso; anuncio: MeuAnuncioDTO; endereco: string; discreto: boolean }) {
  if (passo === "ATIVAR") return <BotaoAtivarDesativar anuncioId={anuncio.id} desativado ate={formatarDia(anuncio.expiraEm)} />
  const rotulo = passo === "PAGAR" ? `Pagar ${formatarReais(anuncio.pagamentoPendente?.valorCentavos ?? 0)}` : ROTULO[passo]
  return (
    <Link href={`${endereco}#${passo === "DIVULGAR" ? "divulgar" : "pagamento"}`} aria-label={`${rotulo}: ${anuncio.titulo}`} className={cn("botao botao-pequeno", discreto && "botao-vazado")}>
      {rotulo}
    </Link>
  )
}
