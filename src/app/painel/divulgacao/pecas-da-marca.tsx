"use client"

// APRESENTAÇÃO — as peças da marca e os textos prontos em Painel → Divulgação (feature 030: RF-310, RF-315).
// Baixar, e compartilhar com a imagem no aparelho que aceita arquivo, como no kit do anúncio (feature 020).

import { Check, Copy, Download, Share2 } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

export interface ImagemDaMarca {
  url: string
  /** Nome do arquivo baixado. */
  nome: string
  rotulo: string
  largura: number
  altura: number
  /** Fundo transparente fora do desenho: a prévia mostra o xadrez. */
  transparente: boolean
  /** A mesma peça em SVG, vetorizada (RF-316). */
  urlSvg: string
  nomeSvg: string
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

const XADREZ = "bg-[repeating-conic-gradient(#e4e4e4_0_25%,#ffffff_0_50%)] bg-[length:18px_18px]"

export function PecasDaMarca({ imagens }: { imagens: ImagemDaMarca[] }) {
  const podeCompartilhar = useCompartilharArquivo()
  const [enviando, setEnviando] = useState<string | null>(null)

  async function compartilhar(imagem: ImagemDaMarca) {
    setEnviando(imagem.url)
    try {
      const resposta = await fetch(imagem.url)
      if (!resposta.ok) throw new Error(String(resposta.status))
      await navigator.share({ files: [new File([await resposta.blob()], imagem.nome, { type: "image/png" })] })
    } catch (erro) {
      if ((erro as Error)?.name !== "AbortError") toast.error("Não foi possível compartilhar. Baixe a imagem.")
    } finally {
      setEnviando(null)
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {imagens.map((imagem) => {
        const comprida = imagem.largura / imagem.altura >= 2.4
        return (
          <figure key={imagem.url} className={comprida ? "col-span-2 flex flex-col gap-2 border border-fio p-2 sm:col-span-3 lg:col-span-2" : "flex flex-col gap-2 border border-fio p-2"}>
            <div className="flex flex-1 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagem.url}
                alt={imagem.rotulo}
                loading="lazy"
                style={{ aspectRatio: `${imagem.largura} / ${imagem.altura}` }}
                className={`w-full border border-tinta ${imagem.transparente ? XADREZ : "bg-white"}`}
              />
            </div>
            <figcaption className="flex flex-col">
              <span className="text-xs font-semibold">{imagem.rotulo}</span>
              <span className="text-xs text-tinta-suave">
                {imagem.largura} × {imagem.altura}
              </span>
            </figcaption>
            <div className="flex flex-wrap gap-2">
              {podeCompartilhar && (
                <button type="button" className="botao botao-pequeno" disabled={enviando !== null} onClick={() => compartilhar(imagem)}>
                  <Share2 className="size-4" aria-hidden />
                  {enviando === imagem.url ? "Preparando…" : "Compartilhar"}
                </button>
              )}
              <a href={imagem.url} download={imagem.nome} className="botao botao-vazado botao-pequeno" title="PNG, para postar">
                <Download className="size-4" aria-hidden />
                Baixar
              </a>
              <a href={imagem.urlSvg} download={imagem.nomeSvg} className="botao botao-vazado botao-pequeno" title="SVG, vetorizado: não perde qualidade em nenhum tamanho">
                <Download className="size-4" aria-hidden />
                Vetor
              </a>
            </div>
          </figure>
        )
      })}
    </div>
  )
}

export function TextoProntoDaMarca({ id, titulo, explicacao, texto, limite }: { id: string; titulo: string; explicacao: string; texto: string; limite?: number }) {
  const [copiado, setCopiado] = useState(false)
  const linhas = Math.min(10, texto.split("\n").length + Math.ceil(texto.length / 90))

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
    <div className="flex flex-col gap-2 border border-fio p-3">
      <label htmlFor={`texto-${id}`} className="font-titulo text-sm font-bold uppercase">
        {titulo}
      </label>
      <p className="text-xs text-tinta-suave">
        {explicacao}
        {limite ? ` ${texto.length} de ${limite} caracteres.` : ""}
      </p>
      <textarea id={`texto-${id}`} readOnly value={texto} rows={linhas} className="campo text-sm" onFocus={(e) => e.currentTarget.select()} />
      <div>
        <button type="button" className="botao botao-pequeno" onClick={copiar}>
          {copiado ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copiado ? "Copiado" : "Copiar texto"}
        </button>
      </div>
    </div>
  )
}
