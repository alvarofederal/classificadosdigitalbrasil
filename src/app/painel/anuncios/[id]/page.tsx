// APRESENTAÇÃO — o anúncio pelo admin: editar, fotos, publicar como cortesia, confirmar Pix, visitas, mensagens (feature 007: RF-84, RF-93; feature 013: RF-133).
// Feature 025 (RF-261, RF-262, RF-264): o anúncio da conta do administrador, sem prazo.
// Em partes que abrem e fecham, na mesma ordem da tela do dono (feature 035: RF-363, RN-366).
// O anúncio apagado pela rodada dos vencidos tem tela própria, só com o que ficou (feature 018: RF-184).

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { AnuncioDoPainelDTO } from "@/application/queries/consultas"
import { Faixa } from "@/components/jornal/pecas"
import { SecaoDobravel } from "@/components/secao-dobravel"
import { DetalheDeVisitas } from "@/components/visitas/visitas"
import { MAXIMO_FOTOS, situacaoExibida } from "@/domain/anuncio/anuncio"
import { textoParaDivulgar } from "@/domain/anuncio/divulgacao"
import { RESULTADOS_DO_ANUNCIO } from "@/domain/anuncio/resultado"
import { ORIGENS_DO_PAGAMENTO, SITUACOES_DO_PAGAMENTO } from "@/domain/pagamento/pagamento"
import { container } from "@/infrastructure/container"
import { ehSemPrazo } from "@/domain/anuncio/sem-prazo"
import { formatarCelular, formatarDataHora, formatarDia, formatarReais, plural, prazoDoAnuncio, reaisParaCampo } from "@/lib/formatadores"
import { NOMES_DOS_PLANOS } from "@/lib/planos"
import { exigirPerfil } from "@/lib/sessao"
import { urlDoSite } from "@/lib/site"
import { AlbumFotos } from "../../../minha-conta/_componentes/album-fotos"
import { EditorAnuncio } from "../../../minha-conta/_componentes/editor-anuncio"
import { KitDeDivulgacao } from "../../../minha-conta/_componentes/kit-de-divulgacao"
import { SeloSituacao } from "../../../minha-conta/_componentes/selo-situacao"
import { BotaoAcao } from "../../_componentes/botao-acao"
import {
  adicionarFotosAdminAction,
  ativarAnuncioAdminAction,
  confirmarPagamentoAction,
  desativarAnuncioAdminAction,
  editarAnuncioAdminAction,
  prepararUploadAdminAction,
  removerAnuncioAdminAction,
  removerFotoAdminAction,
  reordenarFotosAdminAction,
  restaurarAnuncioAction,
} from "../../actions"
import { FormularioCortesia } from "./formulario-cortesia"

export const metadata: Metadata = { title: "Anúncio", robots: { index: false } }

export default async function AnuncioNoPainel({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ novo?: string; naoPublicado?: string }>
}) {
  const [{ id }, busca, admin] = await Promise.all([params, searchParams, exigirPerfil("ADMIN")])
  const c = container()
  const anuncio = await c.painel.anuncio(id)
  if (!anuncio) notFound()
  const agora = c.relogio.agora()
  const situacao = situacaoExibida(anuncio.situacao, anuncio.expiraEm, agora)
  // Feature 025 (RF-264, RN-261): o anúncio da conta do administrador pode ficar sem prazo.
  const doAdmin = anuncio.anunciante.id === admin.id
  const semPrazo = ehSemPrazo(anuncio.expiraEm)
  const comDiasCorrendo = !semPrazo && anuncio.expiraEm !== null && anuncio.expiraEm.getTime() > agora.getTime()
  const cidade = c.localidades.cidade(anuncio.cidadeCodigo)
  if (anuncio.situacao === "APAGADO") return <AnuncioApagado anuncio={anuncio} lugar={cidade ? `${cidade.nome}/${cidade.uf}` : anuncio.uf} />
  const [categorias, planos, visitas] = await Promise.all([
    c.classificados.categoriasAtivas(),
    c.painel.planos(),
    anuncio.publicadoEm ? c.resumirVisitas.doAnuncio(anuncio) : Promise.resolve(null),
  ])
  const opcoes = categorias.some((cat) => cat.id === anuncio.categoriaId) ? categorias : [{ id: anuncio.categoriaId, nome: anuncio.categoriaNome }, ...categorias]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/painel/anuncios" className="font-titulo text-xs uppercase tracking-wider hover:underline">
          ← Anúncios
        </Link>
        <Faixa como="h1">{anuncio.titulo}</Faixa>
        {/* Feature 025 (RF-261): o aviso depois de salvar o anúncio do administrador. */}
        {busca.novo === "1" && situacao === "NO_AR" && (
          <p className="border-2 border-sucesso px-3 py-2 text-sm font-semibold" role="status">
            Anúncio no caderno, sem prazo e sem cobrança.
          </p>
        )}
        {busca.naoPublicado === "1" && situacao !== "NO_AR" && (
          <p className="border-2 border-perigo px-3 py-2 text-sm font-semibold" role="alert">
            O anúncio foi salvo, mas não entrou no caderno. Em{" "}
            <a href="#pagamento" className="link">
              Pagamento
            </a>
            , use Publicar como cortesia, com Sem prazo marcado.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <SeloSituacao situacao={situacao} />
          <span className="font-mono">{anuncio.codigo}</span>
          <span>
            {anuncio.categoriaNome} · {cidade ? `${cidade.nome}/${cidade.uf}` : anuncio.uf} · {NOMES_DOS_PLANOS[anuncio.planoCodigo]}
          </span>
          {situacao === "NO_AR" && <span>no ar {prazoDoAnuncio(anuncio.expiraEm)}</span>}
          {situacao === "NO_AR" && (
            <Link href={`/anuncio/${anuncio.codigo}`} className="link">
              Ver no site
            </Link>
          )}
        </div>
        <p className="text-sm">
          Anunciante: <strong>{anuncio.anunciante.nome}</strong> · {anuncio.anunciante.email}
          {anuncio.anunciante.celular && ` · ${formatarCelular(anuncio.anunciante.celular)}`}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {anuncio.pagamentoPendente && anuncio.situacao !== "REMOVIDO" && (
          <BotaoAcao
            acao={confirmarPagamentoAction.bind(null, anuncio.pagamentoPendente.id)}
            rotulo={`Confirmar Pix de ${formatarReais(anuncio.pagamentoPendente.valorCentavos)} (${anuncio.pagamentoPendente.codigo})`}
            confirmacao="Confirmar o recebimento deste Pix?"
          />
        )}
        {/* Feature 014 (RF-141): o admin desativa e ativa como o dono; o prazo continua correndo. */}
        {situacao === "NO_AR" && (
          <BotaoAcao
            acao={desativarAnuncioAdminAction.bind(null, anuncio.id)}
            rotulo="Desativar anúncio"
            confirmacao={
              semPrazo
                ? "Desativar este anúncio? Ele sai do caderno até ser ativado de novo, ainda sem prazo."
                : `Desativar este anúncio? Ele sai do caderno até ser ativado de novo. O prazo continua correndo até ${formatarDia(anuncio.expiraEm)}.`
            }
            vazado
          />
        )}
        {situacao === "DESATIVADO" && (
          <BotaoAcao
            acao={ativarAnuncioAdminAction.bind(null, anuncio.id)}
            rotulo={semPrazo ? "Ativar anúncio (sem prazo)" : `Ativar anúncio (prazo até ${formatarDia(anuncio.expiraEm)})`}
          />
        )}
        {anuncio.situacao === "REMOVIDO" ? (
          <BotaoAcao acao={restaurarAnuncioAction.bind(null, anuncio.id)} rotulo="Restaurar anúncio" vazado />
        ) : (
          <BotaoAcao acao={removerAnuncioAdminAction.bind(null, anuncio.id)} rotulo="Remover do caderno" confirmacao="Remover este anúncio do caderno?" perigo vazado />
        )}
      </div>

      <div className="border-t border-fio">
        {visitas && busca.novo !== "1" && (
          <SecaoDobravel id="visitas" idDoTitulo="titulo-visitas" titulo="Visitas" resumo={plural(anuncio.visualizacoes, "visita", "visitas")} aberta={situacao === "NO_AR"}>
            <DetalheDeVisitas detalhe={visitas} publicadoEm={anuncio.publicadoEm} deQuem="admin" />
          </SecaoDobravel>
        )}

        <SecaoDobravel id="texto" titulo="Texto e formatação">
          <EditorAnuncio
            acao={editarAnuncioAdminAction.bind(null, anuncio.id)}
            categorias={opcoes}
            planoAtual={anuncio.planoCodigo}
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
          />
        </SecaoDobravel>

        <SecaoDobravel id="album" titulo="Álbum de fotos" resumo={`${anuncio.fotos.length} de ${MAXIMO_FOTOS}`} aberta={busca.novo === "1"}>
          <AlbumFotos
            anuncioId={anuncio.id}
            fotos={anuncio.fotos}
            maximo={MAXIMO_FOTOS}
            acoes={{ preparar: prepararUploadAdminAction, adicionar: adicionarFotosAdminAction, reordenar: reordenarFotosAdminAction, remover: removerFotoAdminAction }}
            receberGuardadas={busca.novo === "1" || busca.naoPublicado === "1"}
          />
        </SecaoDobravel>

        <SecaoDobravel id="mensagens" idDoTitulo="titulo-mensagens" titulo={`Mensagens recebidas (${anuncio.mensagens.length})`}>
          {anuncio.mensagens.length === 0 ? (
            <p className="text-sm text-tinta-suave">Nenhuma mensagem.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {anuncio.mensagens.map((m) => (
                <li key={m.id} className="border border-fio p-3">
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="font-titulo font-bold uppercase">{m.nome}</p>
                    <span className="text-xs text-tinta-suave">{formatarDataHora(m.criadoEm)}</span>
                  </div>
                  <p className="mt-1 whitespace-pre-line">{m.texto}</p>
                  <p className="mt-1 text-sm">
                    Contato: <strong className="select-all">{m.contato}</strong>
                  </p>
                </li>
              ))}
            </ul>
          )}
          {/* Feature 021 (RF-213): a resposta do dono ao "Fechou negócio?". */}
          <p className="text-sm">
            <strong>Fechou negócio?</strong>{" "}
            {anuncio.resultado ? `${RESULTADOS_DO_ANUNCIO[anuncio.resultado]} (respondido em ${formatarDataHora(anuncio.resultadoEm)})` : "Sem resposta do dono."}
          </p>
        </SecaoDobravel>

        {situacao === "NO_AR" && (
          <SecaoDobravel id="divulgar" titulo="Divulgar">
            <KitDeDivulgacao
              codigo={anuncio.codigo}
              texto={textoParaDivulgar(anuncio, cidade ? `${cidade.nome}/${cidade.uf}` : null, `${urlDoSite()}/a/${anuncio.codigo}`)}
            />
          </SecaoDobravel>
        )}

        <SecaoDobravel id="pagamento" titulo="Pagamento" aberta={situacao !== "NO_AR" && situacao !== "DESATIVADO"}>
          <section className="border border-fio p-4">
            <h3 className="mb-3 font-titulo font-bold uppercase">Publicar como cortesia</h3>
            <FormularioCortesia
              anuncioId={anuncio.id}
              planos={planos.map((p) => ({ codigo: p.codigo, nome: p.nome }))}
              planoAtual={anuncio.planoCodigo}
              podeSemPrazo={doAdmin}
              comecaSemPrazo={!comDiasCorrendo}
            />
          </section>
          <Pagamentos pagamentos={anuncio.pagamentos} />
        </SecaoDobravel>
      </div>
    </div>
  )
}

/** Feature 018 (RF-184, RN-185): do anúncio apagado ficam o código, o lugar, o plano, as datas, o dono e os pagamentos. */
function AnuncioApagado({ anuncio, lugar }: { anuncio: AnuncioDoPainelDTO; lugar: string }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/painel/anuncios?situacao=APAGADO" className="font-titulo text-xs uppercase tracking-wider hover:underline">
          ← Anúncios apagados
        </Link>
        <Faixa como="h1">Anúncio apagado</Faixa>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <SeloSituacao situacao="APAGADO" />
          <span className="font-mono">{anuncio.codigo}</span>
          <span>
            {anuncio.categoriaNome} · {lugar} · plano {NOMES_DOS_PLANOS[anuncio.planoCodigo]}
          </span>
          <span>{plural(anuncio.visualizacoes, "visita", "visitas")}</span>
        </div>
        <p className="text-sm">
          Anunciante: <strong>{anuncio.anunciante.nome}</strong> · {anuncio.anunciante.email}
        </p>
      </div>
      <p className="border border-fio px-3 py-2 text-sm">
        Criado em {formatarDia(anuncio.criadoEm)}
        {anuncio.publicadoEm ? `, publicado em ${formatarDia(anuncio.publicadoEm)}, venceu em ${formatarDia(anuncio.expiraEm)}` : ", nunca foi ao ar"} e apagado em{" "}
        {formatarDia(anuncio.apagadoEm)} pela rodada diária. Texto, fotos, mensagens e visitas por pessoa foram apagados; o código não volta a ser usado.
        {anuncio.resultado && ` Fechou negócio? ${RESULTADOS_DO_ANUNCIO[anuncio.resultado]}.`}
      </p>
      <Pagamentos pagamentos={anuncio.pagamentos} />
    </div>
  )
}

function Pagamentos({ pagamentos }: { pagamentos: AnuncioDoPainelDTO["pagamentos"] }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-titulo font-bold uppercase">Pagamentos</h3>
      {pagamentos.length === 0 ? (
        <p className="text-sm text-tinta-suave">Nenhum pagamento.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="tabela">
            <thead>
              <tr>
                <th>Código</th>
                <th>Plano</th>
                <th>Valor</th>
                <th>Dias</th>
                <th>Origem</th>
                <th>Situação</th>
                <th>Gerado</th>
                <th>Confirmado</th>
              </tr>
            </thead>
            <tbody>
              {pagamentos.map((p) => (
                <tr key={p.id}>
                  <td className="font-mono text-xs">{p.codigo}</td>
                  <td>{NOMES_DOS_PLANOS[p.planoCodigo]}</td>
                  <td>{formatarReais(p.valorCentavos)}</td>
                  <td>{p.dias}</td>
                  <td>{p.gateway ? ORIGENS_DO_PAGAMENTO[p.gateway] : "Pix estático"}</td>
                  <td>{SITUACOES_DO_PAGAMENTO[p.situacao]}</td>
                  <td>{formatarDataHora(p.criadoEm)}</td>
                  <td>{formatarDataHora(p.confirmadoEm)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
