// RNF-07, ADR-30 e ADR-31 (feature 029): o site tem um endereço só, o domínio próprio; o www e o .vercel.app levam a ele.
import { afterEach, describe, expect, it, vi } from "vitest"
import nextConfig from "../../next.config"
import {
  DOMINIO_DO_SITE,
  DOMINIOS_ANTIGOS,
  DOMINIOS_QUE_LEVAM_AO_SITE,
  dominioDeProducao,
  redirecionamentosParaODominio,
} from "@/infrastructure/endereco-do-site"
import { urlDoSite } from "@/lib/site"

describe("Endereço do site (RNF-07, RN-300 a RN-303)", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("RN-300: o endereço do site é o domínio próprio", () => {
    expect(DOMINIO_DO_SITE).toBe("classificadosdigitaisbr.com.br")
  })

  it("RN-300: o www, o .vercel.app e o endereço antigo informados pela Vercel viram o domínio do site", () => {
    expect(dominioDeProducao("www.classificadosdigitaisbr.com.br")).toBe(DOMINIO_DO_SITE)
    expect(dominioDeProducao("classificadosdigitaisbrasil.vercel.app")).toBe(DOMINIO_DO_SITE)
    expect(dominioDeProducao("classificadosdigitalbrasil.vercel.app")).toBe(DOMINIO_DO_SITE)
    expect(dominioDeProducao(" ClassificadosDigitaisBrasil.vercel.app ")).toBe(DOMINIO_DO_SITE)
  })

  it("mantém o domínio do site e não inventa um quando a Vercel não informa", () => {
    expect(dominioDeProducao(DOMINIO_DO_SITE)).toBe(DOMINIO_DO_SITE)
    expect(dominioDeProducao(undefined)).toBeNull()
    expect(dominioDeProducao("  ")).toBeNull()
  })

  it("RN-300: os links do site usam o domínio próprio mesmo quando a Vercel informa o .vercel.app", () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "classificadosdigitaisbrasil.vercel.app")
    expect(urlDoSite()).toBe("https://classificadosdigitaisbr.com.br")
  })

  it("RN-301: o www e o .vercel.app levam ao domínio do site com o mesmo caminho, redirecionamento permanente", async () => {
    const regras = await nextConfig.redirects!()
    expect(regras).toEqual(redirecionamentosParaODominio())
    expect(regras.map((r) => r.has?.[0])).toEqual([
      { type: "host", value: "www.classificadosdigitaisbr.com.br" },
      { type: "host", value: "classificadosdigitaisbrasil.vercel.app" },
    ])
    for (const r of regras) {
      expect(r.destination).toBe("https://classificadosdigitaisbr.com.br/:caminho")
      expect("permanent" in r && r.permanent).toBe(true)
    }
  })

  it("RN-302: /api não é redirecionado; as páginas, sim", () => {
    const [regra] = redirecionamentosParaODominio()
    const filtro = regra.source.match(/^\/:caminho\((.*)\)$/)![1]
    const casa = (caminho: string) => new RegExp(`^${filtro}$`).test(caminho)
    for (const pagina of ["", "df/brasilia", "df/brasilia/edicao", "anuncio/ZPC6KM", "apito", "apiario/x", "sitemap.xml"]) {
      expect(casa(pagina), pagina).toBe(true)
    }
    for (const api of ["api", "api/pagamentos/mercadopago", "api/visitas"]) expect(casa(api), api).toBe(false)
  })

  it("RN-303: o endereço antigo não é redirecionado, porque não fica no projeto", () => {
    expect(DOMINIOS_ANTIGOS).toEqual(["classificadosdigitalbrasil.vercel.app"])
    for (const antigo of DOMINIOS_ANTIGOS) expect(DOMINIOS_QUE_LEVAM_AO_SITE).not.toContain(antigo)
  })
})
