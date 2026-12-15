// Feature 035 — criar o anúncio em passos (RF-360, RF-362; RN-360 a RN-364).

import { describe, expect, it } from "vitest"
import { type ConteudoDoAnuncio, ESTILO_PADRAO } from "@/domain/anuncio/anuncio"
import {
  CAMPOS_DO_PASSO,
  DIAS_DO_RASCUNHO,
  PASSOS_DO_ANUNCIO,
  ehPasso,
  errosDoPasso,
  fotosGuardadasValem,
  passoAnterior,
  passoDoErro,
  passoSeguinte,
  primeiroPassoQueFalta,
} from "@/domain/anuncio/passos"
import { PLANOS_INICIAIS } from "@/domain/plano/plano"
import { schemaAnuncio, schemaPlano } from "@/lib/formulario-do-anuncio"
import { diferencaDoPlano } from "@/lib/planos"

const VAZIO: ConteudoDoAnuncio = { categoriaId: "", uf: "", cidadeCodigo: 0, titulo: "", texto: "", precoCentavos: null, estilo: ESTILO_PADRAO }
const PRONTO: ConteudoDoAnuncio = {
  categoriaId: "veiculos",
  uf: "DF",
  cidadeCodigo: 5300108,
  titulo: "Vendo Gol 2010",
  texto: "Completo, 4 portas, revisado.",
  precoCentavos: 2_200_000,
  estilo: ESTILO_PADRAO,
}

describe("passos da criação (RF-360)", () => {
  it("seguem a ordem pedida: texto e formatação, fotos e, por último, publicar", () => {
    expect(PASSOS_DO_ANUNCIO).toEqual(["secao", "cidade", "titulo", "texto", "preco", "formatacao", "fotos", "publicar"])
  })

  it("todo campo do formulário está em um passo só", () => {
    const doFormulario = Object.keys(schemaAnuncio.merge(schemaPlano).shape).sort()
    expect(Object.values(CAMPOS_DO_PASSO).flat().sort()).toEqual(doFormulario)
  })

  it("andam de um em um e param nas pontas", () => {
    expect(passoSeguinte("secao")).toBe("cidade")
    expect(passoAnterior("cidade")).toBe("secao")
    expect(passoSeguinte("publicar")).toBe("publicar")
    expect(passoAnterior("secao")).toBe("secao")
  })

  it("sem plano com foto à venda, pulam as fotos", () => {
    const semFotos = PASSOS_DO_ANUNCIO.filter((p) => p !== "fotos")
    expect(passoSeguinte("formatacao", semFotos)).toBe("publicar")
    expect(passoAnterior("publicar", semFotos)).toBe("formatacao")
  })

  it("só reconhecem os nomes deles no endereço", () => {
    expect(ehPasso("titulo")).toBe(true)
    expect(ehPasso("titulo-mensagens")).toBe(false)
    expect(ehPasso("")).toBe(false)
  })
})

describe("conferência de cada passo (RN-360, RN-362)", () => {
  it("cada passo acusa só o que é dele", () => {
    expect(Object.keys(errosDoPasso("secao", VAZIO))).toEqual(["categoriaId"])
    expect(Object.keys(errosDoPasso("cidade", VAZIO)).sort()).toEqual(["cidadeCodigo", "uf"])
    expect(Object.keys(errosDoPasso("titulo", VAZIO))).toEqual(["titulo"])
    expect(Object.keys(errosDoPasso("texto", VAZIO))).toEqual(["texto"])
  })

  it("preço, formatação e fotos são opcionais", () => {
    for (const passo of ["preco", "formatacao", "fotos", "publicar"] as const) expect(errosDoPasso(passo, VAZIO)).toEqual({})
  })

  it("preço fora do limite não passa", () => {
    expect(errosDoPasso("preco", { ...PRONTO, precoCentavos: 0 })).toHaveProperty("preco")
  })

  it("só espaços não contam como título", () => {
    expect(errosDoPasso("titulo", { ...PRONTO, titulo: "      " })).toHaveProperty("titulo")
  })

  it("o campo recusado pelo servidor leva ao passo dele, o primeiro na ordem", () => {
    expect(passoDoErro({ dias: "x", texto: "y" })).toBe("texto")
    expect(passoDoErro({ cidadeCodigo: "x" })).toBe("cidade")
    expect(passoDoErro({ planoCodigo: "x" })).toBe("publicar")
    expect(passoDoErro({ outro: "x" })).toBeNull()
    expect(passoDoErro(undefined)).toBeNull()
  })
})

describe("onde a criação começa (RN-361)", () => {
  it("em branco, na seção, mesmo com a cidade do cadastro", () => {
    expect(primeiroPassoQueFalta(VAZIO)).toBe("secao")
    expect(primeiroPassoQueFalta({ ...VAZIO, uf: "DF", cidadeCodigo: 5300108 })).toBe("secao")
  })

  it("vindo de \"Anunciar aqui\", no título", () => {
    expect(primeiroPassoQueFalta({ ...VAZIO, categoriaId: "veiculos", uf: "DF", cidadeCodigo: 5300108 })).toBe("titulo")
  })

  it("com o anúncio guardado, em publicar", () => {
    expect(primeiroPassoQueFalta(PRONTO)).toBe("publicar")
  })
})

describe("fotos escolhidas antes do anúncio (RN-363)", () => {
  const agora = Date.UTC(2026, 11, 15, 12)
  const DIA = 86_400_000

  it("valem pelo mesmo prazo do anúncio guardado", () => {
    expect(DIAS_DO_RASCUNHO).toBe(3)
    expect(fotosGuardadasValem(agora - 3 * DIA, agora)).toBe(true)
    expect(fotosGuardadasValem(agora - 3 * DIA - 1, agora)).toBe(false)
  })

  it("data estranha não vale", () => {
    expect(fotosGuardadasValem(Number.NaN, agora)).toBe(false)
    expect(fotosGuardadasValem(agora + DIA, agora)).toBe(false)
  })
})

describe("textos da escolha do plano (RF-364)", () => {
  it("dizem só o que muda de um plano para o outro", () => {
    expect(PLANOS_INICIAIS.map(diferencaDoPlano)).toEqual([
      "Sem fotos",
      "Até 6 fotos",
      "Até 6 fotos · Moldura de destaque",
      "Até 6 fotos · Moldura de destaque · Topo da seção",
    ])
  })
})
