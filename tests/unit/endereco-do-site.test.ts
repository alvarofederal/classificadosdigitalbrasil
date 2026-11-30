// RNF-07 e ADR-30: o site tem um endereço só; o antigo leva ao atual.
import { afterEach, describe, expect, it, vi } from "vitest"
import nextConfig from "../../next.config"
import { DOMINIO_DO_SITE, DOMINIOS_ANTIGOS, dominioDeProducao } from "@/infrastructure/endereco-do-site"
import { urlDoSite } from "@/lib/site"

describe("Endereço do site (RNF-07, ADR-30)", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("troca o endereço antigo informado pela Vercel pelo atual", () => {
    expect(dominioDeProducao("classificadosdigitalbrasil.vercel.app")).toBe(DOMINIO_DO_SITE)
    expect(dominioDeProducao(" ClassificadosDigitalBrasil.vercel.app ")).toBe(DOMINIO_DO_SITE)
  })

  it("mantém o endereço atual e um domínio próprio que venha a existir", () => {
    expect(dominioDeProducao(DOMINIO_DO_SITE)).toBe(DOMINIO_DO_SITE)
    expect(dominioDeProducao("exemplo.com.br")).toBe("exemplo.com.br")
  })

  it("sem endereço da Vercel, não inventa um", () => {
    expect(dominioDeProducao(undefined)).toBeNull()
    expect(dominioDeProducao("  ")).toBeNull()
  })

  it("os links do site usam o endereço atual mesmo quando a Vercel informa o antigo", () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "classificadosdigitalbrasil.vercel.app")
    expect(urlDoSite()).toBe(`https://${DOMINIO_DO_SITE}`)
  })

  it("o endereço antigo redireciona ao atual com o mesmo caminho, menos /api", async () => {
    const regras = await nextConfig.redirects!()
    expect(regras).toHaveLength(DOMINIOS_ANTIGOS.length)
    for (const [i, antigo] of DOMINIOS_ANTIGOS.entries()) {
      expect(regras[i]).toMatchObject({
        source: "/:caminho((?!api/).*)",
        has: [{ type: "host", value: antigo }],
        destination: `https://${DOMINIO_DO_SITE}/:caminho`,
        permanent: true,
      })
    }
    expect(new RegExp("^/((?!api/).*)$").test("/api/pagamentos/aviso")).toBe(false)
    expect(new RegExp("^/((?!api/).*)$").test("/df/brasilia/edicao")).toBe(true)
  })
})
