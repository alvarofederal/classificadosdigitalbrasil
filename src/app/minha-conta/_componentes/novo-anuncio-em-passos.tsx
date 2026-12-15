"use client"

// APRESENTAÇÃO — criar o anúncio em passos, um assunto por tela (feature 035: RF-360 a RF-362, RN-360 a RN-365).
// É um formulário só: todos os campos existem o tempo todo e a tela mostra um passo de cada vez. As ações do servidor não mudam.

import { type FormEvent, useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { BotaoEnviar, Campo, MensagemFormulario, aria, useFormularioAcao } from "@/components/formulario"
import { SeletorLocalidade } from "@/components/seletor-localidade"
import { type ConteudoDoAnuncio, type EstiloDoAnuncio, LIMITES_DO_ANUNCIO } from "@/domain/anuncio/anuncio"
import { PASSOS_DO_ANUNCIO, type PassoDoAnuncio, ehPasso, errosDoPasso, passoAnterior, passoDoErro, passoSeguinte, primeiroPassoQueFalta } from "@/domain/anuncio/passos"
import type { SaldoDoBanco } from "@/domain/banco/banco-de-dias"
import { type Periodo, type Plano, periodosDoPlano, valorDoPeriodo } from "@/domain/plano/plano"
import { centavosDeTextoEmReais } from "@/domain/shared/dinheiro"
import type { ErrosDeCampo } from "@/domain/shared/result"
import type { EstadoFormulario } from "@/lib/formularios"
import { guardarFotos, lerFotosGuardadas } from "@/lib/fotos-guardadas"
import { precoInicial } from "@/lib/planos"
import { cn } from "@/lib/utils"
import { Formatacao, Opcoes, PreviaDoAnuncio, type ValoresDoEditor } from "./campos-do-anuncio"
import { EscolhaDePlano, type FormaDePagamento } from "./escolha-de-plano"
import { FotosDaCriacao } from "./fotos-da-criacao"

const PERGUNTAS: Record<PassoDoAnuncio, string> = {
  secao: "O que você vai anunciar?",
  cidade: "Em que cidade?",
  titulo: "Qual é o título?",
  texto: "Descreva o que está anunciando",
  preco: "Qual é o preço?",
  formatacao: "Como ele sai no caderno?",
  fotos: "Quer pôr fotos?",
  publicar: "Publicar",
}

/** RN-365: tempo em que um segundo toque no mesmo lugar não vale para o passo novo. */
const ESPERA_DO_SEGUNDO_TOQUE_MS = 500

export function NovoAnuncioEmPassos({
  acao,
  categorias,
  iniciais,
  planos,
  semCobranca = false,
  planoAtual,
  diasAtual,
  banco,
  comFotosGuardadas = false,
  textoDoBotao,
  textoDoBotaoComBanco,
  avisoNoFim,
}: {
  acao: (formData: FormData) => Promise<EstadoFormulario>
  categorias: Array<{ id: string; nome: string }>
  iniciais: ValoresDoEditor
  planos: Plano[]
  /** Feature 025 (RF-260): o anúncio do administrador escolhe só o plano, sem preço e sem dias. */
  semCobranca?: boolean
  planoAtual: string
  /** Feature 032 (RF-332): o período que a pessoa já tinha escolhido antes de criar a conta. */
  diasAtual?: Periodo
  /** Saldo do banco de dias (feature 017, RF-172). */
  banco?: SaldoDoBanco
  /** RN-363: quem volta com o anúncio guardado volta também com as fotos. */
  comFotosGuardadas?: boolean
  textoDoBotao: string
  /** Texto do botão quando o anúncio vai ao ar com os dias do banco. */
  textoDoBotaoComBanco?: string
  avisoNoFim?: string
}) {
  const [categoriaId, setCategoriaId] = useState(iniciais.categoriaId)
  const [lugar, setLugar] = useState({ uf: iniciais.uf, cidadeCodigo: iniciais.cidadeCodigo })
  const [titulo, setTitulo] = useState(iniciais.titulo)
  const [texto, setTexto] = useState(iniciais.texto)
  const [preco, setPreco] = useState(iniciais.preco)
  const [estilo, setEstilo] = useState<EstiloDoAnuncio>(iniciais.estilo)
  const [fotos, setFotos] = useState<File[]>([])
  const [preparandoFotos, setPreparandoFotos] = useState(false)
  const [plano, setPlano] = useState(planoAtual)
  const [dias, setDias] = useState<Periodo>(diasAtual ?? 7)
  const [escolha, setEscolha] = useState<{ forma: FormaDePagamento; plano: string }>({ forma: "PIX", plano: planoAtual })

  const precoCentavos = preco.trim() ? centavosDeTextoEmReais(preco.trim()) : null
  const conteudo: ConteudoDoAnuncio = { categoriaId, ...lugar, titulo, texto, precoCentavos, estilo }

  // Sem plano com foto à venda, não há o passo das fotos.
  const planoComFoto = planos.find((p) => p.maxFotos > 0)
  const maximoDeFotos = Math.max(0, ...planos.map((p) => p.maxFotos))
  const passos = PASSOS_DO_ANUNCIO.filter((p) => p !== "fotos" || maximoDeFotos > 0)

  // RN-361: começa no primeiro passo que falta.
  const [inicial] = useState(() => primeiroPassoQueFalta(conteudo))
  const [passo, setPasso] = useState<PassoDoAnuncio>(inicial)
  const [erros, setErros] = useState<ErrosDeCampo>({})
  const passoAtual = useRef<PassoDoAnuncio>(inicial)
  const mudouEm = useRef(Number.NEGATIVE_INFINITY)
  /** Passos que estão no histórico do navegador, para "Voltar" usar o mesmo caminho do botão do celular (RF-361). */
  const caminho = useRef<PassoDoAnuncio[]>([])
  const topo = useRef<HTMLDivElement>(null)
  const pergunta = useRef<HTMLHeadingElement>(null)

  const { estado, pendente, onSubmit, formRef } = useFormularioAcao(acao, {
    antes: async () => {
      const guardou = await guardarFotos(fotos)
      if (!guardou && fotos.length > 0) toast.warning("Este navegador não guardou as fotos. Adicione no álbum depois de criar o anúncio.")
    },
  })

  const mostrar = useCallback((novo: PassoDoAnuncio, errosDoNovo: ErrosDeCampo = {}) => {
    passoAtual.current = novo
    mudouEm.current = performance.now()
    setPasso(novo)
    setErros(errosDoNovo)
  }, [])

  useEffect(() => {
    if (!comFotosGuardadas) return
    void lerFotosGuardadas().then((guardadas) => guardadas.length > 0 && setFotos(guardadas.slice(0, maximoDeFotos)))
  }, [comFotosGuardadas, maximoDeFotos])

  // RF-361: voltar e avançar do navegador andam pelos passos. O endereço guarda só o nome do passo.
  useEffect(() => {
    const pagina = window.location.pathname
    if (window.location.hash) window.history.replaceState(null, "", pagina + window.location.search)
    const aoNavegar = () => {
      if (window.location.pathname !== pagina) return
      const alvo = window.location.hash.slice(1)
      const novo = ehPasso(alvo) ? alvo : inicial
      const avancou = PASSOS_DO_ANUNCIO.indexOf(novo) > PASSOS_DO_ANUNCIO.indexOf(passoAtual.current)
      if (avancou) caminho.current.push(passoAtual.current)
      else caminho.current.pop()
      mostrar(novo)
    }
    window.addEventListener("popstate", aoNavegar)
    return () => window.removeEventListener("popstate", aoNavegar)
  }, [inicial, mostrar])

  // RN-360: campo recusado pelo servidor traz a pessoa ao passo dele.
  useEffect(() => {
    const alvo = passoDoErro(estado?.campos)
    if (!alvo || !estado?.campos) return
    if (alvo !== passoAtual.current) {
      caminho.current = []
      window.history.replaceState(null, "", `#${alvo}`)
    }
    mostrar(alvo, estado.campos)
  }, [estado, mostrar])

  // Ao trocar de passo: o começo da tela à vista e o foco no campo (ou na pergunta, para o leitor de tela).
  const jaMostrado = useRef<PassoDoAnuncio>(inicial)
  useEffect(() => {
    if (jaMostrado.current === passo) return
    jaMostrado.current = passo
    if (topo.current && topo.current.getBoundingClientRect().top < 0) topo.current.scrollIntoView({ block: "start" })
    const campo = formRef.current?.querySelector<HTMLElement>(`[data-passo="${passo}"] [data-foco]`)
    ;(campo ?? pergunta.current)?.focus({ preventScroll: true })
  }, [passo, formRef])

  function avancar(com: ConteudoDoAnuncio = conteudo) {
    const encontrados = errosDoPasso(passo, com)
    if (passo === "preco" && preco.trim() && precoCentavos === null) encontrados.preco = "Preço inválido. Ex.: 22.000,00"
    if (Object.keys(encontrados).length > 0) {
      setErros(encontrados)
      formRef.current?.querySelector<HTMLElement>(`[data-passo="${passo}"] [data-foco]`)?.focus()
      return
    }
    const seguinte = passoSeguinte(passo, passos)
    caminho.current.push(passo)
    window.history.pushState(null, "", `#${seguinte}`)
    mostrar(seguinte)
  }

  function voltar() {
    const anterior = passoAnterior(passo, passos)
    if (caminho.current.at(-1) === anterior) window.history.back()
    else {
      window.history.replaceState(null, "", `#${anterior}`)
      mostrar(anterior)
    }
  }

  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    // RN-365: o segundo toque de um toque duplo cairia no botão do passo novo.
    if (performance.now() - mudouEm.current < ESPERA_DO_SEGUNDO_TOQUE_MS) return evento.preventDefault()
    if (passo !== "publicar") {
      evento.preventDefault()
      return avancar()
    }
    onSubmit(evento)
  }

  function escolherSecao(id: string) {
    if (performance.now() - mudouEm.current < ESPERA_DO_SEGUNDO_TOQUE_MS) return
    setCategoriaId(id)
    avancar({ ...conteudo, categoriaId: id })
  }

  // RN-364: foto pede plano com foto; sem foto nenhuma, volta o plano de antes.
  function mudarFotos(novas: File[]) {
    setFotos(novas)
    const atualTemFoto = (planos.find((p) => p.codigo === plano)?.maxFotos ?? 0) > 0
    const novo = novas.length === 0 ? planos.find((p) => p.codigo === planoAtual) : atualTemFoto ? null : planoComFoto
    if (!novo) return
    setPlano(novo.codigo)
    if (!semCobranca && valorDoPeriodo(novo, dias) === null) setDias(periodosDoPlano(novo)[0] ?? 7)
  }

  const mudarEscolha = useCallback((forma: FormaDePagamento, codigo: string) => setEscolha({ forma, plano: codigo }), [])

  const numero = passos.indexOf(passo) + 1
  const planoEfetivo = semCobranca ? plano : escolha.plano
  const fotosFicamDeFora = fotos.length > 0 && (planos.find((p) => p.codigo === planoEfetivo)?.maxFotos ?? (planoEfetivo === "SIMPLES" ? 0 : maximoDeFotos)) === 0
  const comPrevia = numero > passos.indexOf("cidade") + 1
  const fotosDoBanco = banco?.FOTOS ?? 0

  const previa = (
    <PreviaDoAnuncio
      secao={categorias.find((c) => c.id === categoriaId)?.nome}
      conteudo={conteudo}
      plano={planoEfetivo}
      totalFotos={fotosFicamDeFora ? 0 : fotos.length}
    />
  )

  return (
    <div ref={topo} className="scroll-mt-4">
      <form ref={formRef} onSubmit={aoEnviar} className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]" noValidate>
        <input type="hidden" name="categoriaId" value={categoriaId} />
        <input type="hidden" name="uf" value={lugar.uf} />
        <input type="hidden" name="cidadeCodigo" value={lugar.cidadeCodigo || ""} />

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="rotulo text-tinta-suave">
              Passo {numero} de {passos.length}
            </p>
            <div className="h-1.5 bg-papel-escuro" aria-hidden>
              <div className="h-full bg-tinta transition-all" style={{ width: `${(numero / passos.length) * 100}%` }} />
            </div>
            <h2 ref={pergunta} tabIndex={-1} className="mt-3 font-titulo text-3xl font-bold uppercase leading-tight outline-none sm:text-4xl">
              {PERGUNTAS[passo]}
            </h2>
          </div>

          {estado?.campos && passoDoErro(estado.campos) === null && <MensagemFormulario estado={estado} />}

          <div data-passo="secao" hidden={passo !== "secao"}>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {categorias.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={categoriaId === c.id}
                  onClick={() => escolherSecao(c.id)}
                  className={cn(
                    "flex min-h-16 items-center border-2 px-3 py-2 text-left font-titulo text-base font-semibold uppercase leading-tight",
                    categoriaId === c.id ? "border-tinta bg-tinta text-papel" : "border-fio hover:border-tinta hover:bg-papel-escuro",
                  )}
                >
                  {c.nome}
                </button>
              ))}
            </div>
            {erros.categoriaId && (
              <p role="alert" className="mt-2 text-sm text-perigo">
                {erros.categoriaId}
              </p>
            )}
          </div>

          <div data-passo="cidade" hidden={passo !== "cidade"}>
            <SeletorLocalidade
              grande
              nomeUf="ufEscolhida"
              nomeCidade="cidadeEscolhida"
              ufInicial={iniciais.uf}
              cidadeInicial={iniciais.cidadeCodigo}
              erroUf={erros.uf}
              erroCidade={erros.cidadeCodigo}
              aoMudar={(uf, cidade) => setLugar({ uf, cidadeCodigo: cidade?.codigo ?? 0 })}
            />
          </div>

          <div data-passo="titulo" hidden={passo !== "titulo"}>
            <Campo rotulo="Título" rotuloEscondido nome="titulo" erro={erros.titulo} dica={`${titulo.length}/${LIMITES_DO_ANUNCIO.tituloMax}`}>
              <input
                {...aria("titulo", erros.titulo)}
                data-foco
                className="campo campo-grande uppercase"
                maxLength={LIMITES_DO_ANUNCIO.tituloMax}
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="VENDO GOL 2010"
                autoComplete="off"
                enterKeyHint="next"
              />
            </Campo>
          </div>

          <div data-passo="texto" hidden={passo !== "texto"}>
            <Campo rotulo="Texto" rotuloEscondido nome="texto" erro={erros.texto} dica={`${texto.length}/${LIMITES_DO_ANUNCIO.textoMax}`}>
              <textarea
                {...aria("texto", erros.texto)}
                data-foco
                className="campo campo-grande"
                rows={6}
                maxLength={LIMITES_DO_ANUNCIO.textoMax}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Completo, 4 portas, revisado, IPVA pago. Bairro Centro."
              />
            </Campo>
          </div>

          <div data-passo="preco" hidden={passo !== "preco"}>
            <Campo rotulo="Preço em reais" rotuloEscondido nome="preco" erro={erros.preco}>
              <div className="flex items-center gap-3">
                <span className="font-titulo text-3xl font-bold" aria-hidden>
                  R$
                </span>
                <input
                  {...aria("preco", erros.preco)}
                  data-foco
                  className="campo campo-grande max-w-xs"
                  inputMode="decimal"
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                  placeholder="0,00"
                  autoComplete="off"
                  enterKeyHint="next"
                />
              </div>
            </Campo>
          </div>

          <div data-passo="formatacao" hidden={passo !== "formatacao"} className="flex flex-col gap-5">
            <div className="lg:hidden">{previa}</div>
            <Formatacao estilo={estilo} aoMudar={setEstilo} />
          </div>

          <div data-passo="fotos" hidden={passo !== "fotos"} className="flex flex-col gap-3">
            {!semCobranca && planoComFoto && (
              <p>
                No plano {planoComFoto.nome}, a partir de {precoInicial([planoComFoto])}
                {fotosDoBanco > 0 && `, ou com os seus ${fotosDoBanco} dias com foto`}.
              </p>
            )}
            <FotosDaCriacao fotos={fotos} maximo={maximoDeFotos} aoMudar={mudarFotos} preparando={preparandoFotos} aoPreparar={setPreparandoFotos} />
          </div>

          <div data-passo="publicar" hidden={passo !== "publicar"} className="flex flex-col gap-4">
            {semCobranca ? (
              <>
                <Opcoes nome="planoCodigo" rotulo="Plano" opcoes={Object.fromEntries(planos.map((p) => [p.codigo, p.nome]))} valor={plano} aoMudar={setPlano} />
                {erros.planoCodigo && <p className="text-sm text-perigo">{erros.planoCodigo}</p>}
              </>
            ) : (
              <EscolhaDePlano
                // Com foto escolhida, a escolha recomeça já no plano com foto (RN-364).
                key={fotos.length > 0 ? "com-fotos" : "sem-fotos"}
                planos={planos}
                plano={plano}
                dias={dias}
                aoMudarPlano={setPlano}
                aoMudarDias={setDias}
                erroPlano={erros.planoCodigo}
                erroDias={erros.dias}
                banco={banco}
                aoMudarEscolha={mudarEscolha}
              />
            )}
            {fotosFicamDeFora && (
              <p role="status" className="border-2 border-tinta px-3 py-2 text-sm font-semibold">
                Neste plano, {fotos.length === 1 ? "a foto escolhida fica" : `as ${fotos.length} fotos escolhidas ficam`} de fora.
              </p>
            )}
            {avisoNoFim && <p className="text-sm">{avisoNoFim}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {numero > 1 && (
              <button type="button" className="botao botao-vazado" onClick={voltar} disabled={pendente}>
                Voltar
              </button>
            )}
            {/* Tocar na seção já leva ao passo seguinte; "Continuar" só aparece para quem voltou com ela escolhida. */}
            {(passo !== "secao" || categoriaId) && (
              <BotaoEnviar key={passo} pendente={pendente || preparandoFotos} className="grow sm:grow-0 sm:px-10">
                {passo === "publicar"
                  ? escolha.forma === "BANCO" && textoDoBotaoComBanco
                    ? textoDoBotaoComBanco
                    : textoDoBotao
                  : passo === "preco" && !preco.trim()
                    ? "Continuar sem preço"
                    : passo === "fotos" && fotos.length === 0
                      ? "Continuar sem fotos"
                      : "Continuar"}
              </BotaoEnviar>
            )}
          </div>
        </div>

        {/* No celular, a prévia só aparece onde serve: na formatação, junto das opções, e antes de publicar. */}
        {comPrevia && (
          <aside aria-label="Prévia do anúncio" className={cn("lg:sticky lg:top-4 lg:self-start", passo !== "publicar" && "hidden lg:block")}>
            {previa}
          </aside>
        )}
      </form>
    </div>
  )
}
