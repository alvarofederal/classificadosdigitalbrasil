// DOMÍNIO — a criação do anúncio em passos, um assunto por tela (feature 035: RF-360, RN-360 a RN-362).

import type { ErrosDeCampo } from "../shared/result"
import { type ConteudoDoAnuncio, normalizarConteudo, validarConteudo } from "./anuncio"

/** A ordem pedida pelo Álvaro: texto e formatação, fotos e, por último, o pagamento. */
export const PASSOS_DO_ANUNCIO = ["secao", "cidade", "titulo", "texto", "preco", "formatacao", "fotos", "publicar"] as const
export type PassoDoAnuncio = (typeof PASSOS_DO_ANUNCIO)[number]

/** Campos do formulário que cada passo mostra; o erro de um deles traz a pessoa de volta a esse passo. */
export const CAMPOS_DO_PASSO: Record<PassoDoAnuncio, readonly string[]> = {
  secao: ["categoriaId"],
  cidade: ["uf", "cidadeCodigo"],
  titulo: ["titulo"],
  texto: ["texto"],
  preco: ["preco"],
  formatacao: ["moldura", "estiloTitulo", "alinhamento", "estrelas"],
  fotos: [],
  publicar: ["planoCodigo", "dias", "forma"],
}

/** RN-332 e RN-363: o anúncio e as fotos guardados antes da conta valem por 3 dias. */
export const DIAS_DO_RASCUNHO = 3

export function ehPasso(valor: string): valor is PassoDoAnuncio {
  return (PASSOS_DO_ANUNCIO as readonly string[]).includes(valor)
}

/** RN-360: só os erros do passo, com as regras de sempre do anúncio. */
export function errosDoPasso(passo: PassoDoAnuncio, conteudo: ConteudoDoAnuncio): ErrosDeCampo {
  const erros = validarConteudo(normalizarConteudo(conteudo))
  return Object.fromEntries(Object.entries(erros).filter(([campo]) => CAMPOS_DO_PASSO[passo].includes(campo)))
}

/** RN-361: onde a criação começa. Com tudo preenchido, em "publicar". */
export function primeiroPassoQueFalta(conteudo: ConteudoDoAnuncio): PassoDoAnuncio {
  return PASSOS_DO_ANUNCIO.find((passo) => Object.keys(errosDoPasso(passo, conteudo)).length > 0) ?? "publicar"
}

/** RN-360: o passo do primeiro campo recusado pelo servidor, na ordem da criação. */
export function passoDoErro(campos: ErrosDeCampo | undefined): PassoDoAnuncio | null {
  if (!campos) return null
  return PASSOS_DO_ANUNCIO.find((passo) => CAMPOS_DO_PASSO[passo].some((campo) => campo in campos)) ?? null
}

/** A lista pode vir sem algum passo (sem plano com foto à venda, não há "fotos"). */
export function passoSeguinte(passo: PassoDoAnuncio, passos: readonly PassoDoAnuncio[] = PASSOS_DO_ANUNCIO): PassoDoAnuncio {
  return passos[Math.min(passos.indexOf(passo) + 1, passos.length - 1)]
}

export function passoAnterior(passo: PassoDoAnuncio, passos: readonly PassoDoAnuncio[] = PASSOS_DO_ANUNCIO): PassoDoAnuncio {
  return passos[Math.max(passos.indexOf(passo) - 1, 0)]
}

/** RN-363: foto guardada há mais de 3 dias (ou com data estranha) não vale mais. */
export function fotosGuardadasValem(guardadasEm: number, agora: number): boolean {
  const idade = agora - guardadasEm
  return Number.isFinite(idade) && idade >= 0 && idade <= DIAS_DO_RASCUNHO * 86_400_000
}
