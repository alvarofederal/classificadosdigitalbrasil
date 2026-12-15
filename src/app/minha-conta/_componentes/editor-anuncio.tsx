"use client"

// APRESENTAÇÃO — editar o anúncio que já existe: os campos numa tela, com a prévia ao lado (RF-10, RF-12).
// Criar é em passos, em `novo-anuncio-em-passos.tsx` (feature 035).

import { useState } from "react"
import { BotaoEnviar, Campo, MensagemFormulario, aria, useFormularioAcao } from "@/components/formulario"
import { SeletorLocalidade } from "@/components/seletor-localidade"
import { type EstiloDoAnuncio, LIMITES_DO_ANUNCIO } from "@/domain/anuncio/anuncio"
import { centavosDeTextoEmReais } from "@/domain/shared/dinheiro"
import type { EstadoFormulario } from "@/lib/formularios"
import { Formatacao, PreviaDoAnuncio, type ValoresDoEditor } from "./campos-do-anuncio"

export function EditorAnuncio({
  acao,
  categorias,
  iniciais,
  totalFotos = 0,
  codigo,
  planoAtual = "SIMPLES",
}: {
  acao: (formData: FormData) => Promise<EstadoFormulario>
  categorias: Array<{ id: string; nome: string }>
  iniciais: ValoresDoEditor
  totalFotos?: number
  codigo?: string
  planoAtual?: string
}) {
  const [titulo, setTitulo] = useState(iniciais.titulo)
  const [texto, setTexto] = useState(iniciais.texto)
  const [preco, setPreco] = useState(iniciais.preco)
  const [estilo, setEstilo] = useState<EstiloDoAnuncio>(iniciais.estilo)
  const [categoriaId, setCategoriaId] = useState(iniciais.categoriaId)
  const { estado, pendente, onSubmit, formRef, erro } = useFormularioAcao(acao)

  const precoCentavos = preco.trim() ? centavosDeTextoEmReais(preco.trim()) : null

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]" noValidate>
      <div className="flex flex-col gap-4">
        <MensagemFormulario estado={estado} />

        <Campo rotulo="Seção" nome="categoriaId" erro={erro("categoriaId")}>
          <select {...aria("categoriaId", erro("categoriaId"))} className="campo" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </Campo>

        <SeletorLocalidade ufInicial={iniciais.uf} cidadeInicial={iniciais.cidadeCodigo} erroUf={erro("uf")} erroCidade={erro("cidadeCodigo")} />

        <Campo rotulo="Título" nome="titulo" erro={erro("titulo")} dica={`${titulo.length}/${LIMITES_DO_ANUNCIO.tituloMax}`}>
          <input
            {...aria("titulo", erro("titulo"))}
            className="campo uppercase"
            maxLength={LIMITES_DO_ANUNCIO.tituloMax}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
        </Campo>

        <Campo rotulo="Texto" nome="texto" erro={erro("texto")} dica={`${texto.length}/${LIMITES_DO_ANUNCIO.textoMax}`}>
          <textarea
            {...aria("texto", erro("texto"))}
            className="campo"
            rows={5}
            maxLength={LIMITES_DO_ANUNCIO.textoMax}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </Campo>

        <Campo rotulo="Preço (opcional)" nome="preco" erro={erro("preco")} dica="Baixando o preço, o valor antigo aparece riscado.">
          <input {...aria("preco", erro("preco"))} className="campo" inputMode="decimal" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="0,00" />
        </Campo>

        <Formatacao estilo={estilo} aoMudar={setEstilo} />

        <BotaoEnviar pendente={pendente} className="self-start">
          Salvar alterações
        </BotaoEnviar>
      </div>

      <aside className="lg:sticky lg:top-4 lg:self-start" aria-label="Prévia do anúncio">
        <PreviaDoAnuncio
          secao={categorias.find((c) => c.id === categoriaId)?.nome}
          conteudo={{ titulo, texto, precoCentavos, estilo }}
          plano={planoAtual}
          totalFotos={totalFotos}
          codigo={codigo}
        />
      </aside>
    </form>
  )
}
