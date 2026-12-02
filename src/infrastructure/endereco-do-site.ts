// INFRAESTRUTURA — o endereço público do site (ADR-13, ADR-30, ADR-31, RNF-07).

/** Endereço do site: links, QR Codes, canonical, mapa do site, e-mails e aviso do gateway usam este. */
export const DOMINIO_DO_SITE = "classificadosdigitaisbr.com.br"

/**
 * Outros endereços que estão no projeto da Vercel e levam ao do site, com o mesmo caminho (RN-301).
 * O `.vercel.app` fica para os QR Codes, cartazes e links feitos antes do domínio próprio.
 */
export const DOMINIOS_QUE_LEVAM_AO_SITE: readonly string[] = [
  "www.classificadosdigitaisbr.com.br",
  "classificadosdigitaisbrasil.vercel.app",
]

/** Endereços que o site já teve e que não ficam no projeto da Vercel (decisão do Álvaro, 2026-11-30; RN-303). */
export const DOMINIOS_ANTIGOS: readonly string[] = ["classificadosdigitalbrasil.vercel.app"]

/**
 * O domínio de produção que a Vercel informa (`VERCEL_PROJECT_PRODUCTION_URL`), trocado pelo do site quando é
 * um dos outros endereços dele. A Vercel informa o domínio de produção mais curto, que pode não ser o do site.
 */
export function dominioDeProducao(informadoPelaVercel: string | undefined): string | null {
  const dominio = informadoPelaVercel?.trim().toLowerCase()
  if (!dominio) return null
  if (DOMINIOS_QUE_LEVAM_AO_SITE.includes(dominio) || DOMINIOS_ANTIGOS.includes(dominio)) return DOMINIO_DO_SITE
  return dominio
}

/**
 * Redirecionamentos dos outros endereços para o do site, com o mesmo caminho e a mesma busca (308; RN-301).
 * `/api` fica de fora (RN-302): o aviso do gateway vai para o endereço cadastrado no painel do Mercado Pago, que
 * pode ser o `.vercel.app`; é um POST, e o gateway não segue redirecionamento.
 */
export function redirecionamentosParaODominio() {
  return DOMINIOS_QUE_LEVAM_AO_SITE.map((host) => ({
    source: "/:caminho((?!api(?:/|$)).*)",
    has: [{ type: "host" as const, value: host }],
    destination: `https://${DOMINIO_DO_SITE}/:caminho`,
    permanent: true,
  }))
}
