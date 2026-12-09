// APRESENTAÇÃO — gravar, ler e apagar o cookie do anúncio escrito antes da conta (feature 032: RN-332; ADR-33).
import "server-only"

import { cookies } from "next/headers"
import type { RascunhoDoAnuncio } from "@/application/use-cases/anuncios/rascunho"
import { COOKIE_DO_RASCUNHO, DIAS_DO_RASCUNHO, codificarRascunho, lerRascunho } from "./rascunho"

export async function gravarRascunho(rascunho: RascunhoDoAnuncio): Promise<void> {
  ;(await cookies()).set(COOKIE_DO_RASCUNHO, codificarRascunho(rascunho), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DIAS_DO_RASCUNHO * 24 * 60 * 60,
  })
}

export async function rascunhoGuardado(): Promise<RascunhoDoAnuncio | null> {
  return lerRascunho((await cookies()).get(COOKIE_DO_RASCUNHO)?.value)
}

/** RN-332: publicado o anúncio, o guardado sai. */
export async function apagarRascunho(): Promise<void> {
  const jar = await cookies()
  if (jar.get(COOKIE_DO_RASCUNHO)) jar.delete(COOKIE_DO_RASCUNHO)
}
