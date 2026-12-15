// APRESENTAÇÃO — um anúncio do anunciante, em partes que abrem e fecham (feature 035: RF-363, RN-366): visitas (feature 013),
// texto e formatação, álbum, mensagens, divulgar e pagamento. Diz também até quando o vencido fica guardado (feature 018: RF-181).

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Faixa } from "@/components/jornal/pecas"
import { SecaoDobravel } from "@/components/secao-dobravel"
import { DetalheDeVisitas } from "@/components/visitas/visitas"
import { MAXIMO_FOTOS, type SituacaoExibida, avisoDoRecemCriado, situacaoExibida } from "@/domain/anuncio/anuncio"
import { textoParaDivulgar } from "@/domain/anuncio/divulgacao"
import { DIAS_DAS_MENSAGENS, guardadoAte, mensagensAte, mensagensVencidas } from "@/domain/anuncio/guarda"
import { podePerguntarResultado } from "@/domain/anuncio/resultado"
import { ORIGENS_DO_PAGAMENTO, SITUACOES_DO_PAGAMENTO } from "@/domain/pagamento/pagamento"
import { container } from "@/infrastructure/container"
import { diasRestantes, formatarDataHora, formatarDia, formatarReais, plural, reaisParaCampo } from "@/lib/formatadores"
import { NOMES_DOS_PLANOS } from "@/lib/planos"
import { exigirPerfil } from "@/lib/sessao"
import { caminhoDoAnuncio, urlDoSite } from "@/lib/site"
import { AlbumFotos } from "../../_componentes/album-fotos"
import { BotaoAtivarDesativar, BotaoRemover, RenovarComPlano } from "../../_componentes/botoes-anuncio"
import { CobrancaPixCartao } from "../../_componentes/cobranca-pix"
import { EditorAnuncio } from "../../_componentes/editor-anuncio"
import { FechouNegocio } from "../../_componentes/fechou-negocio"
import { KitDeDivulgacao } from "../../_componentes/kit-de-divulgacao"
import { SeloSituacao } from "../../_componentes/selo-situacao"
import { adicionarFotosAction, editarAnuncioAction, prepararUploadAction, removerFotoAction, reordenarFotosAction } from "../../actions"

export const metadata: Metadata = { title: "Meu anúncio", robots: { index: false } }

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ novo?: string }> }

export default async function MeuAnuncio({ params, searchParams }: Props) {
  const usuario = await exigirPerfil("ANUNCIANTE")
  const { id } = await params
  const c = container()
  const anuncio = await c.minhaConta.meuAnuncio(usuario.id, id)
  if (!anuncio) notFound()

  const agora = c.relogio.agora()
  const situacao = situacaoExibida(anuncio.situacao, anuncio.expiraEm, agora)
  const cidade = c.localidades.cidade(anuncio.cidadeCodigo)
  const [categorias, planos, cobranca, visitas, banco] = await Promise.all([
    c.classificados.categoriasAtivas(),
    c.classificados.planosAVenda(),
    anuncio.pagamentoPendente ? c.montarCobrancaPix.executar(anuncio.pagamentoPendente) : Promise.resolve(null),
    // RF-132: só anúncio que já esteve no caderno tem visitas.
    anuncio.publicadoEm ? c.resumirVisitas.doAnuncio(anuncio) : Promise.resolve(null),
    // Feature 017 (RF-173): renovar ou prolongar com os dias do banco.
    c.minhaConta.saldoDoBanco(usuario.id),
  ])
  // RN-171 e RN-172: anúncio ainda em prazo aceita a partir de 1 dia, e Com foto só recebe dias com foto.
  const prazoAtual = situacao === "NO_AR" || situacao === "DESATIVADO" ? { planoCodigo: anuncio.planoCodigo } : null
  const maximoDeFotos = Math.min(MAXIMO_FOTOS, planos.find((p) => p.codigo === anuncio.planoCodigo)?.maxFotos ?? MAXIMO_FOTOS)
  const semAlbum = maximoDeFotos === 0 && anuncio.fotos.length === 0
  // A seção atual continua na lista mesmo se o admin a desativou depois.
  const opcoes = categorias.some((cat) => cat.id === anuncio.categoriaId) ? categorias : [{ id: anuncio.categoriaId, nome: anuncio.categoriaNome }, ...categorias]
  if (anuncio.mensagensNaoLidas > 0) await c.marcarMensagensLidas.executar({ usuarioId: usuario.id, perfil: usuario.perfil }, anuncio.id)
  // RN-90: o aviso de quem acabou de criar acompanha o pagamento; depois de pago, não pede o Pix de novo.
  const recemCriado = (await searchParams).novo === "1"
  const aviso = avisoDoRecemCriado(recemCriado, situacao, cobranca !== null)
  const ultimoConfirmado = anuncio.pagamentos.filter((p) => p.confirmadoEm).sort((a, b) => (b.confirmadoEm?.getTime() ?? 0) - (a.confirmadoEm?.getTime() ?? 0))[0]
  const noPrazo = situacao === "NO_AR" || situacao === "DESATIVADO"
  const temDias = banco.SIMPLES + banco.FOTOS > 0
  // RN-366: sem prazo correndo, a pessoa veio pagar ou renovar; sem cobrança aberta, a escolha já aparece.
  const escolherPlano = <RenovarComPlano anuncioId={anuncio.id} planos={planos} planoAtual={anuncio.planoCodigo} rotulo="Gerar o Pix" banco={banco} prazoAtual={prazoAtual} />

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Link href="/minha-conta" className="font-titulo text-xs uppercase tracking-wider hover:underline">
          ← Meus anúncios
        </Link>
        <Faixa como="h1">{anuncio.titulo}</Faixa>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <SeloSituacao situacao={situacao} />
          <span>
            {anuncio.categoriaNome} · {cidade ? `${cidade.nome}/${cidade.uf}` : anuncio.uf} · {NOMES_DOS_PLANOS[anuncio.planoCodigo]}
          </span>
          {noPrazo && (
            <span>
              Até {formatarDia(anuncio.expiraEm)} ({plural(diasRestantes(anuncio.expiraEm, agora), "dia", "dias")})
            </span>
          )}
          {/* Feature 018 (RF-181, RN-182, RN-184): até quando o anúncio fica guardado. */}
          {situacao === "EXPIRADO" && <span>Expirou em {formatarDia(anuncio.expiraEm)}</span>}
          {(situacao === "EXPIRADO" || situacao === "AGUARDANDO_PAGAMENTO") && <span>Guardado até {formatarDia(guardadoAte(anuncio))}, depois é apagado</span>}
          {situacao === "NO_AR" && (
            <Link href={caminhoDoAnuncio(anuncio.codigo)} className="link font-bold">
              Ver no site
            </Link>
          )}
        </div>
      </div>

      {situacao === "DESATIVADO" && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-2 border-tinta px-3 py-2">
          <span>Fora do caderno: ninguém vê o anúncio.</span>
          <BotaoAtivarDesativar anuncioId={anuncio.id} desativado ate={formatarDia(anuncio.expiraEm)} />
        </div>
      )}

      {aviso === "PAGAR" && (
        <p role="status" className="border-2 border-sucesso bg-sucesso/10 px-3 py-2">
          Anúncio salvo. Falta pagar o Pix.
        </p>
      )}
      {aviso === "NO_AR" && (
        <p role="status" className="border-2 border-sucesso bg-sucesso/10 px-3 py-2">
          {ultimoConfirmado?.gateway === "CORTESIA"
            ? "Anúncio publicado como cortesia."
            : ultimoConfirmado?.gateway === "BANCO"
              ? "Anúncio publicado com dias do banco."
              : "Pagamento confirmado. O anúncio está no caderno."}{" "}
          {/* Feature 020 (RF-205): logo depois de publicar, o próximo passo é divulgar. */}
          <a href="#divulgar" className="link font-bold">
            Divulgue agora
          </a>
          .
        </p>
      )}

      {/* RF-363: as partes do anúncio, na ordem pedida pelo Álvaro. */}
      <div className="border-t border-fio">
        {visitas && !recemCriado && (
          <SecaoDobravel id="visitas" idDoTitulo="titulo-visitas" titulo="Visitas" resumo={plural(anuncio.visualizacoes, "visita", "visitas")} aberta={noPrazo && anuncio.mensagensNaoLidas === 0}>
            <DetalheDeVisitas detalhe={visitas} publicadoEm={anuncio.publicadoEm} deQuem="dono" />
          </SecaoDobravel>
        )}

        <SecaoDobravel id="texto" idDoTitulo="titulo-texto" titulo="Texto e formatação">
          <EditorAnuncio
            acao={editarAnuncioAction.bind(null, anuncio.id)}
            categorias={opcoes}
            iniciais={{
              categoriaId: anuncio.categoriaId,
              uf: anuncio.uf,
              cidadeCodigo: anuncio.cidadeCodigo,
              titulo: anuncio.titulo,
              texto: anuncio.texto,
              preco: reaisParaCampo(anuncio.precoCentavos),
              estilo: anuncio.estilo,
            }}
            totalFotos={anuncio.fotos.length}
            codigo={anuncio.codigo}
            planoAtual={anuncio.planoCodigo}
          />
        </SecaoDobravel>

        <SecaoDobravel
          id="album"
          idDoTitulo="titulo-album"
          titulo="Álbum de fotos"
          resumo={semAlbum ? "sem foto neste plano" : `${anuncio.fotos.length} de ${maximoDeFotos}`}
          aberta={recemCriado && situacao === "NO_AR" && !semAlbum}
        >
          {semAlbum ? (
            <p className="text-sm">
              O plano {NOMES_DOS_PLANOS[anuncio.planoCodigo]} não tem fotos.{" "}
              <a href="#pagamento" className="link font-bold">
                Mudar para o plano Com foto
              </a>
            </p>
          ) : (
            <AlbumFotos
              anuncioId={anuncio.id}
              fotos={anuncio.fotos}
              maximo={maximoDeFotos}
              acoes={{ preparar: prepararUploadAction, adicionar: adicionarFotosAction, reordenar: reordenarFotosAction, remover: removerFotoAction }}
              receberGuardadas={recemCriado}
            />
          )}
        </SecaoDobravel>

        <SecaoDobravel
          id="mensagens"
          idDoTitulo="titulo-mensagens"
          titulo={`Mensagens recebidas (${anuncio.mensagens.length})`}
          resumo={anuncio.mensagensNaoLidas > 0 ? <strong className="faixa px-1.5 text-xs">{plural(anuncio.mensagensNaoLidas, "nova", "novas")}</strong> : undefined}
          aberta={anuncio.mensagensNaoLidas > 0}
        >
          {/* Feature 018 (RF-181, RN-183): as mensagens do vencido ficam 90 dias. */}
          {situacao === "EXPIRADO" && (
            <p className="text-sm">
              {mensagensVencidas(anuncio, agora)
                ? `As mensagens foram apagadas ${DIAS_DAS_MENSAGENS} dias depois do vencimento.`
                : `Ficam para leitura até ${formatarDia(mensagensAte(anuncio))}.`}
            </p>
          )}
          {anuncio.mensagens.length === 0 ? (
            <p className="text-sm text-tinta-suave">Nenhuma mensagem ainda.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {anuncio.mensagens.map((m) => (
                <li key={m.id} className="cartao p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-titulo font-bold uppercase">
                      {m.nome} {!m.lida && <span className="faixa ml-1 px-1.5 text-xs">Nova</span>}
                    </p>
                    <span className="text-xs text-tinta-suave">{formatarDataHora(m.criadoEm)}</span>
                  </div>
                  <p className="mt-1 whitespace-pre-line">{m.texto}</p>
                  <p className="mt-2 text-sm">
                    Responder para: <strong className="select-all">{m.contato}</strong>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SecaoDobravel>

        {/* Feature 020 (RF-200): kit de divulgação, só para o anúncio no ar (RN-200). */}
        {situacao === "NO_AR" && (
          <SecaoDobravel id="divulgar" idDoTitulo="titulo-divulgar" titulo="Divulgar">
            <KitDeDivulgacao
              codigo={anuncio.codigo}
              texto={textoParaDivulgar(anuncio, cidade ? `${cidade.nome}/${cidade.uf}` : null, `${urlDoSite()}/a/${anuncio.codigo}`)}
            />
          </SecaoDobravel>
        )}

        <SecaoDobravel id="pagamento" idDoTitulo="titulo-pagamento" titulo="Pagamento" resumo={resumoDoPagamento(situacao, cobranca !== null)} aberta={!noPrazo}>
          {cobranca && <CobrancaPixCartao cobranca={cobranca} anuncioId={anuncio.id} />}
          {cobranca ? (
            <details>
              <summary className="cursor-pointer font-titulo text-sm font-bold uppercase">{temDias ? "Trocar o plano ou usar dias do banco" : "Trocar o plano ou o período"}</summary>
              <div className="mt-3">{escolherPlano}</div>
            </details>
          ) : (
            <>
              {noPrazo && <p className="text-sm">Os dias novos somam aos que ainda restam.</p>}
              {escolherPlano}
            </>
          )}
          {anuncio.pagamentos.length > 0 && (
            <details>
              <summary className="cursor-pointer font-titulo text-sm font-bold uppercase">Pagamentos feitos e gerados ({anuncio.pagamentos.length})</summary>
              <div className="mt-3 overflow-x-auto">
                <table className="tabela">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Plano</th>
                      <th>Valor</th>
                      <th>Período</th>
                      <th>Situação</th>
                      <th>Gerado em</th>
                      <th>Confirmado em</th>
                    </tr>
                  </thead>
                  <tbody>
                    {anuncio.pagamentos.map((p) => (
                      <tr key={p.id}>
                        <td className="font-mono text-xs">{p.codigo}</td>
                        <td>{NOMES_DOS_PLANOS[p.planoCodigo]}</td>
                        {/* RN-181: o uso do banco aparece como "Dias do banco". */}
                        <td>{p.gateway === "CORTESIA" || p.gateway === "BANCO" ? ORIGENS_DO_PAGAMENTO[p.gateway] : formatarReais(p.valorCentavos)}</td>
                        <td>{plural(p.dias, "dia", "dias")}</td>
                        <td>{SITUACOES_DO_PAGAMENTO[p.situacao]}</td>
                        <td>{formatarDataHora(p.criadoEm)}</td>
                        <td>{formatarDataHora(p.confirmadoEm)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </SecaoDobravel>
      </div>

      {/* Feature 021 (RF-210, RN-210): só para anúncio que já esteve no caderno. */}
      {podePerguntarResultado(anuncio) && !recemCriado && (
        <FechouNegocio anuncioId={anuncio.id} resultado={anuncio.resultado} noAr={situacao === "NO_AR"} ate={formatarDia(anuncio.expiraEm)} />
      )}

      <div className="flex flex-wrap gap-3">
        {situacao === "NO_AR" && <BotaoAtivarDesativar anuncioId={anuncio.id} desativado={false} ate={formatarDia(anuncio.expiraEm)} />}
        <BotaoRemover anuncioId={anuncio.id} />
      </div>
    </div>
  )
}

function resumoDoPagamento(situacao: SituacaoExibida, temCobranca: boolean): string {
  if (temCobranca) return "falta pagar o Pix"
  if (situacao === "NO_AR" || situacao === "DESATIVADO") return "mais dias ou outro plano"
  return situacao === "AGUARDANDO_PAGAMENTO" ? "pôr no caderno" : "renovar"
}
