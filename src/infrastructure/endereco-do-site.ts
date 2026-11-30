// INFRAESTRUTURA — o endereço público do site na Vercel (ADR-13, ADR-30, RNF-07).

/** Endereço atual do site: links, QR Codes, canonical, mapa do site e aviso do gateway usam este. */
export const DOMINIO_DO_SITE = "classificadosdigitaisbrasil.vercel.app"

/** Endereços que o site já teve. Não ficam no projeto da Vercel (decisão do Álvaro, 2026-11-30) e nunca vão para os links. */
export const DOMINIOS_ANTIGOS: readonly string[] = ["classificadosdigitalbrasil.vercel.app"]

/**
 * O domínio de produção que a Vercel informa (`VERCEL_PROJECT_PRODUCTION_URL`), trocado pelo atual quando é um antigo.
 * A Vercel informa o domínio de produção mais curto, e o antigo tem uma letra a menos que o atual.
 */
export function dominioDeProducao(informadoPelaVercel: string | undefined): string | null {
  const dominio = informadoPelaVercel?.trim().toLowerCase()
  if (!dominio) return null
  return DOMINIOS_ANTIGOS.includes(dominio) ? DOMINIO_DO_SITE : dominio
}
