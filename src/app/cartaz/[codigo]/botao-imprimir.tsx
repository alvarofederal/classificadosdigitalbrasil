"use client"

import { Printer } from "lucide-react"

/** Feature 028: o A4 da Edição da semana usa o mesmo botão, com outro rótulo. */
export function BotaoImprimir({ rotulo = "Imprimir cartaz" }: { rotulo?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="botao botao-pequeno shrink-0">
      <Printer className="size-4" aria-hidden />
      {rotulo}
    </button>
  )
}
