// Feature 036: a ordem de "Meus anúncios" e o próximo passo de cada um (RN-370, RN-371).

import { describe, expect, it } from "vitest"
import type { Situacao } from "@/domain/anuncio/anuncio"
import { acabando, organizarLista, proximoPasso } from "@/domain/anuncio/lista"

const AGORA = new Date("2026-12-16T12:00:00Z")
const em = (dias: number) => new Date(AGORA.getTime() + dias * 86_400_000)
const anuncio = (id: string, situacao: Situacao, expiraEm: Date | null, criadoEm: Date) => ({ id, situacao, expiraEm, criadoEm })

describe("ordem da lista (RN-370)", () => {
  it("põe o que falta pagar primeiro, depois no ar e desativados, e separa os vencidos", () => {
    const { emAndamento, expirados } = organizarLista(
      [
        anuncio("desativado", "DESATIVADO", em(5), em(-1)),
        anuncio("no-ar-antigo", "PUBLICADO", em(2), em(-9)),
        anuncio("no-ar-novo", "PUBLICADO", em(10), em(-2)),
        anuncio("vencido-antigo", "PUBLICADO", em(-30), em(-40)),
        anuncio("falta-pagar", "AGUARDANDO_PAGAMENTO", null, em(-20)),
        anuncio("vencido-desativado", "DESATIVADO", em(-1), em(-8)),
      ],
      AGORA,
    )
    expect(emAndamento.map((i) => i.anuncio.id)).toEqual(["falta-pagar", "no-ar-novo", "no-ar-antigo", "desativado"])
    expect(expirados.map((i) => i.anuncio.id)).toEqual(["vencido-desativado", "vencido-antigo"])
    expect(expirados.every((i) => i.situacao === "EXPIRADO")).toBe(true)
  })

  it("não muda a lista recebida e aceita lista vazia", () => {
    const lista = [anuncio("a", "PUBLICADO", em(5), em(-2)), anuncio("b", "AGUARDANDO_PAGAMENTO", null, em(-1))]
    organizarLista(lista, AGORA)
    expect(lista.map((a) => a.id)).toEqual(["a", "b"])
    expect(organizarLista([], AGORA)).toEqual({ emAndamento: [], expirados: [] })
  })
})

describe("próximo passo (RN-371)", () => {
  const passo = (situacao: Parameters<typeof proximoPasso>[0]["situacao"], temPixEmAberto: boolean, expiraEm: Date | null) =>
    proximoPasso({ situacao, temPixEmAberto, expiraEm }, AGORA)

  it("com Pix em aberto, é pagar, em qualquer situação", () => {
    expect(passo("AGUARDANDO_PAGAMENTO", true, null)).toBe("PAGAR")
    expect(passo("NO_AR", true, em(10))).toBe("PAGAR")
    expect(passo("DESATIVADO", true, em(10))).toBe("PAGAR")
    expect(passo("EXPIRADO", true, em(-2))).toBe("PAGAR")
  })

  it("sem Pix em aberto, segue a situação", () => {
    expect(passo("AGUARDANDO_PAGAMENTO", false, null)).toBe("PUBLICAR")
    expect(passo("NO_AR", false, em(10))).toBe("DIVULGAR")
    expect(passo("DESATIVADO", false, em(1))).toBe("ATIVAR")
    expect(passo("EXPIRADO", false, em(-2))).toBe("RENOVAR")
    expect(passo("REMOVIDO", false, em(10))).toBeNull()
    expect(passo("APAGADO", true, null)).toBeNull()
  })

  it("no ar, vira renovar nos últimos 3 dias", () => {
    expect(passo("NO_AR", false, em(3.01))).toBe("DIVULGAR")
    expect(passo("NO_AR", false, em(3))).toBe("RENOVAR")
    expect(passo("NO_AR", false, em(0.5))).toBe("RENOVAR")
    expect(acabando(null, AGORA)).toBe(false)
  })
})
