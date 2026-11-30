"use client"

// APRESENTAÇÃO — "Corrigir e-mail" de uma conta em Painel → Usuários (feature 027: RF-280).

import { useState } from "react"
import { BotaoEnviar, Campo, aria, useFormularioAcao } from "@/components/formulario"
import { corrigirEmailDoUsuarioAction } from "../actions"

export function CorrigirEmail({ usuarioId, emailAtual }: { usuarioId: string; emailAtual: string }) {
  const [aberto, setAberto] = useState(false)
  const { pendente, onSubmit, formRef, erro } = useFormularioAcao(corrigirEmailDoUsuarioAction.bind(null, usuarioId), {
    aoSucesso: () => setAberto(false),
  })

  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)} className="link text-xs">
        Corrigir e-mail
      </button>
    )
  }
  return (
    <form ref={formRef} onSubmit={onSubmit} className="mt-1 flex flex-wrap items-end gap-2" noValidate>
      <Campo rotulo="E-mail certo" nome="email" erro={erro("email")}>
        <input {...aria("email", erro("email"))} type="email" defaultValue={emailAtual} autoComplete="off" className="campo w-64" autoFocus />
      </Campo>
      <BotaoEnviar pendente={pendente}>Salvar</BotaoEnviar>
      <button type="button" onClick={() => setAberto(false)} className="link pb-2 text-sm">
        Cancelar
      </button>
    </form>
  )
}
