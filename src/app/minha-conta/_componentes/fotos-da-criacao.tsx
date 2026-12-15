"use client"

// APRESENTAÇÃO — escolher as fotos antes de o anúncio existir (feature 035: RF-362, RN-363). Aqui nada sai do navegador.

import { Camera, Loader2, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { ehFotoAceita, reduzirFoto } from "@/lib/fotos-no-navegador"
import { cn } from "@/lib/utils"

export function FotosDaCriacao({
  fotos,
  maximo,
  aoMudar,
  preparando,
  aoPreparar,
}: {
  fotos: File[]
  maximo: number
  aoMudar: (fotos: File[]) => void
  /** Enquanto reduz as fotos, a tela não avança sem elas. */
  preparando: boolean
  aoPreparar: (preparando: boolean) => void
}) {
  const entrada = useRef<HTMLInputElement>(null)
  const cheio = fotos.length >= maximo

  async function escolher(arquivos: File[]) {
    const aceitas = arquivos.filter(ehFotoAceita).slice(0, maximo - fotos.length)
    if (aceitas.length < arquivos.length) toast.warning(`Entraram ${aceitas.length} foto(s). O álbum aceita até ${maximo}, em JPG, PNG, WEBP ou HEIC.`)
    if (aceitas.length === 0) return
    aoPreparar(true)
    try {
      const prontas = await Promise.all(
        aceitas.map(async (arquivo) => {
          const foto = await reduzirFoto(arquivo)
          return foto instanceof File ? foto : new File([foto], arquivo.name, { type: foto.type })
        }),
      )
      aoMudar([...fotos, ...prontas])
    } finally {
      aoPreparar(false)
      if (entrada.current) entrada.current.value = ""
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <label
        className={cn(
          "flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-tinta p-4 text-center hover:bg-papel-escuro has-[:focus-visible]:outline has-[:focus-visible]:outline-2",
          (preparando || cheio) && "pointer-events-none opacity-55",
        )}
      >
        {preparando ? <Loader2 className="size-8 animate-spin" aria-hidden /> : <Camera className="size-8" aria-hidden />}
        <span className="font-titulo text-lg font-bold uppercase">{preparando ? "Preparando…" : "Adicionar fotos"}</span>
        <span className="text-sm text-tinta-suave">
          {fotos.length} de {maximo}
        </span>
        <input
          ref={entrada}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={preparando || cheio}
          onChange={(e) => escolher(Array.from(e.target.files ?? []))}
        />
      </label>

      {fotos.length > 0 && (
        <ul className="grid grid-cols-3 gap-3">
          {fotos.map((foto, i) => (
            <li key={`${foto.name}-${foto.size}-${i}`} className="relative aspect-[4/3] border border-fio bg-papel-escuro">
              <Miniatura foto={foto} rotulo={`Foto ${i + 1}`} />
              <button
                type="button"
                aria-label={`Tirar a foto ${i + 1}`}
                title="Tirar a foto"
                onClick={() => aoMudar(fotos.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 inline-flex size-9 items-center justify-center bg-tinta text-papel hover:opacity-85"
              >
                <X className="size-5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Miniatura({ foto, rotulo }: { foto: File; rotulo: string }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    const nova = URL.createObjectURL(foto)
    setUrl(nova)
    return () => URL.revokeObjectURL(nova)
  }, [foto])
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={rotulo} className="h-full w-full object-cover text-xs" /> : null
}
