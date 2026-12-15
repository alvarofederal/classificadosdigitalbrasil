"use client"

// APRESENTAÇÃO — uma parte da tela que abre e fecha, com o resumo à vista (feature 035: RF-363, RN-366).
// O endereço que aponta para ela, ou para algo dentro dela (links dos e-mails), abre a parte e leva até lá.

import { ChevronDown } from "lucide-react"
import { type ReactNode, useEffect, useRef, useState } from "react"

export function SecaoDobravel({
  id,
  idDoTitulo,
  titulo,
  resumo,
  aberta: comecaAberta = false,
  children,
}: {
  id: string
  /** Endereço antigo da parte (`#titulo-mensagens`), usado nos e-mails já enviados. */
  idDoTitulo?: string
  titulo: string
  resumo?: ReactNode
  aberta?: boolean
  children: ReactNode
}) {
  const [aberta, setAberta] = useState(comecaAberta)
  const parte = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const conferir = () => {
      const alvo = document.getElementById(window.location.hash.slice(1))
      if (!alvo || !parte.current?.contains(alvo)) return
      setAberta(true)
      // Depois de abrir, para o navegador medir o lugar certo.
      requestAnimationFrame(() => alvo.scrollIntoView({ block: "start" }))
    }
    if (window.location.hash) conferir()
    window.addEventListener("hashchange", conferir)
    return () => window.removeEventListener("hashchange", conferir)
  }, [])

  return (
    <details ref={parte} id={id} open={aberta} onToggle={(e) => setAberta(e.currentTarget.open)} className="group scroll-mt-4 border-b border-fio">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-2 hover:bg-papel-escuro [&::-webkit-details-marker]:hidden">
        <h2 id={idDoTitulo} className="scroll-mt-4 font-titulo text-lg font-bold uppercase">
          {titulo}
        </h2>
        {resumo !== undefined && <span className="text-sm text-tinta-suave">{resumo}</span>}
        <ChevronDown className="ml-auto size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="flex flex-col gap-4 pb-6 pt-2">{children}</div>
    </details>
  )
}
