"use client"

// APRESENTAÇÃO — peças do anúncio usadas na criação em passos e na edição: formatação e prévia (RF-10, RF-12; feature 035).

import { Images, MessageSquare } from "lucide-react"
import { CaixaAnuncio } from "@/components/jornal/caixa-anuncio"
import { ALINHAMENTOS, ESTILOS_DE_TITULO, type EstiloDoAnuncio, MOLDURAS } from "@/domain/anuncio/anuncio"
import { planoTemDestaque } from "@/domain/plano/plano"
import { cn } from "@/lib/utils"

export interface ValoresDoEditor {
  categoriaId: string
  uf: string
  cidadeCodigo: number
  titulo: string
  texto: string
  preco: string
  estilo: EstiloDoAnuncio
}

export function Formatacao({ estilo, aoMudar }: { estilo: EstiloDoAnuncio; aoMudar: (estilo: EstiloDoAnuncio) => void }) {
  return (
    <div className="flex flex-col gap-4">
      <Opcoes nome="moldura" rotulo="Moldura" opcoes={MOLDURAS} valor={estilo.moldura} aoMudar={(moldura) => aoMudar({ ...estilo, moldura })} />
      <Opcoes nome="estiloTitulo" rotulo="Título" opcoes={ESTILOS_DE_TITULO} valor={estilo.estiloTitulo} aoMudar={(estiloTitulo) => aoMudar({ ...estilo, estiloTitulo })} />
      <Opcoes nome="alinhamento" rotulo="Alinhamento" opcoes={ALINHAMENTOS} valor={estilo.alinhamento} aoMudar={(alinhamento) => aoMudar({ ...estilo, alinhamento })} />
      <label className="flex items-center gap-2">
        <input type="checkbox" name="estrelas" checked={estilo.estrelas} onChange={(e) => aoMudar({ ...estilo, estrelas: e.target.checked })} className="size-4 accent-tinta" />
        <span className="rotulo">Estrelas ★ ★ ★</span>
      </label>
    </div>
  )
}

/** Do tamanho de uma coluna do caderno: o anúncio aparece aqui como vai sair. */
export function PreviaDoAnuncio({
  secao,
  conteudo,
  plano,
  totalFotos,
  codigo,
}: {
  secao?: string
  conteudo: { titulo: string; texto: string; precoCentavos: number | null; estilo: EstiloDoAnuncio }
  plano: string
  totalFotos: number
  codigo?: string
}) {
  return (
    <div className="mx-auto w-[15.5rem] border border-dashed border-tinta/40 p-2">
      <p className="tarja-secao mb-2 text-sm">{secao || "Seção"}</p>
      <CaixaAnuncio
        destaque={planoTemDestaque(plano)}
        conteudo={conteudo}
        rodape={
          <div className="flex min-h-7 items-center justify-between gap-1 font-titulo text-[0.62rem] font-semibold uppercase" aria-hidden>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="size-3.5" />
              Msg
            </span>
            <span className="text-[0.58rem] tracking-wider text-tinta-suave">Cód. {codigo ?? "······"}</span>
            <span className={cn("inline-flex items-center gap-0.5", totalFotos === 0 && "opacity-30")}>
              <Images className="size-3.5" />
              {totalFotos}
            </span>
          </div>
        }
      />
    </div>
  )
}

export function Opcoes<T extends string>({
  nome,
  rotulo,
  opcoes,
  valor,
  aoMudar,
}: {
  nome: string
  rotulo: string
  opcoes: Record<T, string>
  valor: T
  aoMudar: (valor: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={rotulo} className="flex flex-col gap-1.5">
      <span className="rotulo">{rotulo}</span>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(opcoes) as T[]).map((chave) => (
          <label
            key={chave}
            className={cn(
              "cursor-pointer border px-3 py-1.5 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2",
              valor === chave ? "border-tinta bg-tinta text-papel" : "border-fio bg-papel-claro hover:bg-papel-escuro",
            )}
          >
            <input type="radio" name={nome} value={chave} checked={valor === chave} onChange={() => aoMudar(chave)} className="sr-only" />
            {opcoes[chave]}
          </label>
        ))}
      </div>
    </div>
  )
}
