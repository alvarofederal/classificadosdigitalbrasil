"use client"

// APRESENTAÇÃO — imagens e texto pronto da Edição da semana (feature 028: RF-291, RF-293).
// Baixar, compartilhar com a imagem (no aparelho que aceita arquivo) e copiar ou mandar o texto, como no kit do anúncio (feature 020).

import { Check, Copy, Download, Share2 } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

export interface ImagemDaEdicao {
  url: string
  /** Nome do arquivo baixado. */
  nome: string
  rotulo: string
}

function useCompartilharArquivo(): boolean {
  const [pode, setPode] = useState(false)
  useEffect(() => {
    try {
      const teste = new File([new Blob(["x"], { type: "image/png" })], "teste.png", { type: "image/png" })
      setPode(typeof navigator.canShare === "function" && navigator.canShare({ files: [teste] }))
    } catch {
      setPode(false)
    }
  }, [])
  return pode
}

export function ImagensDaEdicao({ imagens, texto, vertical }: { imagens: ImagemDaEdicao[]; texto: string; vertical: boolean }) {
  const podeCompartilhar = useCompartilharArquivo()
  const [enviando, setEnviando] = useState<string | null>(null)

  async function compartilhar(imagem: ImagemDaEdicao) {
    setEnviando(imagem.url)
    try {
      const resposta = await fetch(imagem.url)
      if (!resposta.ok) throw new Error(String(resposta.status))
      const arquivo = new File([await resposta.blob()], imagem.nome, { type: "image/png" })
      // Alguns aplicativos descartam o texto que vai junto com a imagem: ele já fica copiado para colar.
      await navigator.clipboard.writeText(texto).catch(() => undefined)
      await navigator.share({ files: [arquivo], text: texto })
    } catch (erro) {
      if ((erro as Error)?.name !== "AbortError") toast.error("Não foi possível compartilhar. Baixe a imagem e copie o texto.")
    } finally {
      setEnviando(null)
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {imagens.map((imagem) => (
        <figure key={imagem.url} className="flex flex-col gap-2 border border-fio p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imagem.url}
            alt={imagem.rotulo}
            loading="lazy"
            className={vertical ? "mx-auto aspect-[9/16] w-full border border-tinta bg-white" : "mx-auto aspect-[4/5] w-full border border-tinta bg-white"}
          />
          <figcaption className="text-xs font-semibold">{imagem.rotulo}</figcaption>
          <div className="flex flex-wrap gap-2">
            {podeCompartilhar && (
              <button type="button" className="botao botao-pequeno" disabled={enviando !== null} onClick={() => compartilhar(imagem)}>
                <Share2 className="size-4" aria-hidden />
                {enviando === imagem.url ? "Preparando…" : "Compartilhar"}
              </button>
            )}
            <a href={imagem.url} download={imagem.nome} className="botao botao-vazado botao-pequeno">
              <Download className="size-4" aria-hidden />
              Baixar
            </a>
          </div>
        </figure>
      ))}
    </div>
  )
}

export function TextoDaEdicao({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(true)
      toast.success("Texto copiado.")
      setTimeout(() => setCopiado(false), 2500)
    } catch {
      toast.error("Não foi possível copiar. Selecione o texto e copie.")
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <textarea id="texto-da-edicao" readOnly value={texto} rows={6} className="campo font-mono text-sm" onFocus={(e) => e.currentTarget.select()} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="botao botao-pequeno" onClick={copiar}>
          {copiado ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copiado ? "Copiado" : "Copiar texto"}
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer" className="botao botao-vazado botao-pequeno">
          Enviar o texto pelo WhatsApp
        </a>
      </div>
    </div>
  )
}
