"use client"

import { useState } from "react"
import { BotaoEnviar, Campo, MensagemFormulario, aria, useFormularioAcao } from "@/components/formulario"
import { publicarCortesiaAction } from "../../actions"

export function FormularioCortesia({
  anuncioId,
  planos,
  planoAtual,
  podeSemPrazo = false,
  comecaSemPrazo = false,
}: {
  anuncioId: string
  planos: Array<{ codigo: string; nome: string }>
  planoAtual: string
  /** Feature 025 (RF-264, RN-261): só no anúncio da conta do próprio administrador. */
  podeSemPrazo?: boolean
  /** Começa marcado, a não ser que o anúncio tenha dias correndo. */
  comecaSemPrazo?: boolean
}) {
  const { estado, pendente, onSubmit, formRef, erro } = useFormularioAcao(publicarCortesiaAction.bind(null, anuncioId))
  // Para dar dias ao anúncio dele, basta desmarcar (RN-265).
  const [semPrazo, setSemPrazo] = useState(podeSemPrazo && comecaSemPrazo)
  return (
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-wrap items-end gap-3" noValidate>
      <MensagemFormulario estado={estado} />
      <Campo rotulo="Plano" nome="planoCodigo" erro={erro("planoCodigo")}>
        <select {...aria("planoCodigo", erro("planoCodigo"))} className="campo" defaultValue={planoAtual}>
          {planos.map((p) => (
            <option key={p.codigo} value={p.codigo}>
              {p.nome}
            </option>
          ))}
        </select>
      </Campo>
      {!semPrazo && (
        <Campo rotulo="Dias" nome="dias" erro={erro("dias")}>
          <input {...aria("dias", erro("dias"))} type="number" min={1} max={365} defaultValue={30} className="campo w-24" />
        </Campo>
      )}
      {podeSemPrazo && (
        <label className="flex items-center gap-2 pb-2">
          <input type="checkbox" name="semPrazo" checked={semPrazo} onChange={(e) => setSemPrazo(e.target.checked)} className="size-4 accent-tinta" />
          <span className="rotulo">Sem prazo</span>
        </label>
      )}
      <BotaoEnviar pendente={pendente}>Publicar</BotaoEnviar>
    </form>
  )
}
