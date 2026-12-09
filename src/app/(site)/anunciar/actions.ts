"use server"

// APRESENTAÇÃO — guardar o anúncio escrito antes da conta e seguir para a conta (feature 032: RF-331, RN-330, RN-332, RN-333).

import { redirect } from "next/navigation"
import { container } from "@/infrastructure/container"
import { conteudoDe, schemaAnuncio, schemaPlano } from "@/lib/formulario-do-anuncio"
import { type EstadoFormulario, deResultado, lerFormulario } from "@/lib/formularios"
import { destinoDoRascunho } from "@/lib/rascunho"
import { gravarRascunho } from "@/lib/rascunho-cookie"
import { usuarioAtual } from "@/lib/sessao"

export async function guardarRascunhoAction(formData: FormData): Promise<EstadoFormulario> {
  const lido = lerFormulario(schemaAnuncio.merge(schemaPlano), formData)
  if (!lido.ok) return lido.estado
  // RN-330: conferido como um anúncio de verdade, para corrigir aqui, e não depois da conta.
  const conferido = await container().conferirRascunho.executar({
    ...conteudoDe(lido.dados),
    planoCodigo: lido.dados.planoCodigo,
    dias: lido.dados.dias,
  })
  if (!conferido.ok) return deResultado(conferido)
  await gravarRascunho(conferido.valor)
  redirect(destinoDoRascunho(await usuarioAtual()))
}
