// Feature 025: anúncios do administrador, sem limite, de graça e sem prazo (RF-260 a RF-265, RN-260 a RN-266). Dados inventados.
import { describe, expect, it } from "vitest"
import type { AnuncioPublicoDTO } from "@/application/queries/consultas"
import type { UsuarioRegistro } from "@/application/ports/acesso"
import { CriarAnuncioDoAdministradorUseCase } from "@/application/use-cases/anuncios/anuncio-do-administrador"
import { AtivarOuDesativarAnuncioUseCase } from "@/application/use-cases/anuncios/gerenciar-anuncios"
import { AvisarMensagemNovaUseCase } from "@/application/use-cases/anuncios/mensagens"
import { ConfirmarPagamentoUseCase, PublicarCortesiaUseCase } from "@/application/use-cases/pagamentos/pagamentos"
import { ESTILO_PADRAO, fimQueContaNaRenovacao, situacaoExibida } from "@/domain/anuncio/anuncio"
import { cortesDaRodada } from "@/domain/anuncio/guarda"
import { DIAS_SEM_PRAZO, FIM_SEM_PRAZO, ehSemPrazo } from "@/domain/anuncio/sem-prazo"
import { JANELA_DO_AVISO_DE_VENCIMENTO_MS } from "@/domain/anuncio/vencimento"
import { ORDEM_DA_VITRINE, ORDEM_DO_CADERNO, dadosDoAnuncio } from "@/infrastructure/prisma/mapeadores"
import { dadosEstruturadosDoAnuncio } from "@/lib/dados-estruturados"
import { prazoDoAnuncio } from "@/lib/formatadores"
import { caderno, enderecosDeTeste, localidades } from "../fakes"

const DIA = 86_400_000
const ADMIN_ID = "admin-1"
const conteudo = {
  categoriaId: "cat-veiculos",
  uf: "DF",
  cidadeCodigo: 5300108,
  titulo: "Vendo bicicleta aro 29",
  texto: "Quadro de alumínio, 21 marchas, revisada.",
  precoCentavos: 90_000,
  estilo: ESTILO_PADRAO,
}

function usuario(id: string, perfil: "ADMIN" | "ANUNCIANTE"): UsuarioRegistro {
  return {
    id,
    nome: perfil === "ADMIN" ? "Administrador Teste" : "Anunciante Teste",
    cpf: perfil === "ADMIN" ? "11144477735" : "52998224725",
    email: `${id}@exemplo.com`,
    celular: "61900000000",
    uf: "DF",
    cidadeCodigo: 5300108,
    senhaHash: "hash:segredo",
    perfil,
    ativo: true,
    deveTrocarSenha: false,
    aceitouTermosEm: null,
    emailConfirmadoEm: new Date("2026-11-01T12:00:00Z"),
  }
}

function montar() {
  const c = caderno()
  const confirmar = new ConfirmarPagamentoUseCase(c.anuncios, c.pagamentos, c.relogio)
  const cortesia = new PublicarCortesiaUseCase(c.anuncios, c.depsDePagamento, confirmar)
  return {
    ...c,
    confirmar,
    cortesia,
    criar: new CriarAnuncioDoAdministradorUseCase(c.anuncios, c.categorias, localidades, c.codigos, c.planos, cortesia),
    ativarOuDesativar: new AtivarOuDesativarAnuncioUseCase(c.anuncios, c.relogio),
  }
}

async function anuncioDoAdmin(t: ReturnType<typeof montar>, planoCodigo = "SIMPLES") {
  const r = await t.criar.executar(ADMIN_ID, { ...conteudo, planoCodigo })
  if (!r.ok) throw new Error(r.mensagem)
  return r.valor
}

async function anuncioDeOutro(t: ReturnType<typeof montar>) {
  return t.anuncios.inserir({
    ...conteudo,
    codigo: "OUTRO1",
    usuarioId: "anunciante-1",
    situacao: "AGUARDANDO_PAGAMENTO",
    planoCodigo: "SIMPLES",
    prioridade: 0,
    publicadoEm: null,
    expiraEm: null,
  })
}

describe("Sem prazo no domínio (RN-262, RN-264, RN-265)", () => {
  it("o fim do sem prazo é reconhecido; datas comuns e vazias não", () => {
    expect(ehSemPrazo(FIM_SEM_PRAZO)).toBe(true)
    expect(ehSemPrazo(new Date("2027-01-01T00:00:00Z"))).toBe(false)
    expect(ehSemPrazo(null)).toBe(false)
  })

  it("RN-262: segue no ar em qualquer data, e a rodada diária e o aviso de vencimento nunca o alcançam", () => {
    const daquiAMuitoTempo = new Date("2900-06-01T00:00:00Z")
    expect(situacaoExibida("PUBLICADO", FIM_SEM_PRAZO, daquiAMuitoTempo)).toBe("NO_AR")
    const agora = new Date("2026-11-27T12:00:00Z")
    expect(cortesDaRodada(agora).vencidosAte.getTime()).toBeLessThan(FIM_SEM_PRAZO.getTime())
    expect(agora.getTime() + JANELA_DO_AVISO_DE_VENCIMENTO_MS).toBeLessThan(FIM_SEM_PRAZO.getTime())
  })

  it("RN-265: dar dias ao sem prazo conta a partir de agora", () => {
    expect(fimQueContaNaRenovacao("PUBLICADO", FIM_SEM_PRAZO)).toBeNull()
    expect(fimQueContaNaRenovacao("DESATIVADO", FIM_SEM_PRAZO)).toBeNull()
  })

  it("RF-262: a tela mostra \"sem prazo\" no lugar da data", () => {
    expect(prazoDoAnuncio(FIM_SEM_PRAZO)).toBe("sem prazo")
    expect(prazoDoAnuncio(new Date("2026-12-12T15:00:00Z"))).toBe("até 12/12/2026")
  })
})

describe("Novo anúncio do administrador (RF-260, RN-260)", () => {
  it("entra no caderno na hora, sem Pix e sem prazo, na conta dele, registrado como cortesia de valor zero", async () => {
    const t = montar()
    const r = await anuncioDoAdmin(t)
    expect(r.publicado).toBe(true)
    const anuncio = (await t.anuncios.buscarPorId(r.anuncioId))!
    expect(anuncio).toMatchObject({ usuarioId: ADMIN_ID, situacao: "PUBLICADO", planoCodigo: "SIMPLES" })
    expect(anuncio.expiraEm).toEqual(FIM_SEM_PRAZO)
    const pagamentos = [...t.pagamentos.itens.values()]
    expect(pagamentos).toHaveLength(1)
    expect(pagamentos[0]).toMatchObject({ gateway: "CORTESIA", valorCentavos: 0, dias: DIAS_SEM_PRAZO, situacao: "CONFIRMADO", confirmadoPorId: ADMIN_ID })
  })

  it("aceita todos os planos, até Vitrine, mesmo fora de venda, e não tem limite de quantidade", async () => {
    const t = montar()
    const vitrine = t.planos.itens.find((p) => p.codigo === "VITRINE")!
    await t.planos.salvar({ ...vitrine, ativo: false })
    for (const plano of ["SIMPLES", "FOTOS", "DESTAQUE", "VITRINE", "VITRINE", "VITRINE"]) await anuncioDoAdmin(t, plano)
    const doAdmin = [...t.anuncios.itens.values()].filter((a) => a.usuarioId === ADMIN_ID)
    expect(doAdmin).toHaveLength(6)
    expect(doAdmin.every((a) => a.situacao === "PUBLICADO" && ehSemPrazo(a.expiraEm))).toBe(true)
    // RN-50: o plano continua valendo para a ordem (Vitrine no alto).
    expect(doAdmin.find((a) => a.planoCodigo === "VITRINE")!.prioridade).toBeGreaterThan(doAdmin.find((a) => a.planoCodigo === "SIMPLES")!.prioridade)
  })

  it("confere o conteúdo e o plano antes de gravar", async () => {
    const t = montar()
    const r = await t.criar.executar(ADMIN_ID, { ...conteudo, titulo: "", planoCodigo: "OURO" })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.campos ?? {})).toEqual(expect.arrayContaining(["titulo", "planoCodigo"]))
    expect(t.anuncios.itens.size).toBe(0)
    expect(t.pagamentos.itens.size).toBe(0)
  })
})

describe("Cortesia sem prazo (RF-264, RN-261, RN-264, RN-265)", () => {
  it("RN-261: anúncio de outra pessoa não fica sem prazo", async () => {
    const t = montar()
    const anuncioId = await anuncioDeOutro(t)
    const r = await t.cortesia.executar({ adminId: ADMIN_ID, anuncioId, planoCodigo: "SIMPLES", dias: 0, semPrazo: true })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.codigo).toBe("SEM_PRAZO_SO_DO_ADMIN")
    expect((await t.anuncios.buscarPorId(anuncioId))!.situacao).toBe("AGUARDANDO_PAGAMENTO")
    expect(t.pagamentos.itens.size).toBe(0)
  })

  it("a cortesia comum de outra pessoa continua de 1 a 365 dias", async () => {
    const t = montar()
    const anuncioId = await anuncioDeOutro(t)
    expect((await t.cortesia.executar({ adminId: ADMIN_ID, anuncioId, planoCodigo: "SIMPLES", dias: 0 })).ok).toBe(false)
    expect((await t.cortesia.executar({ adminId: ADMIN_ID, anuncioId, planoCodigo: "SIMPLES", dias: 30 })).ok).toBe(true)
    expect(ehSemPrazo((await t.anuncios.buscarPorId(anuncioId))!.expiraEm)).toBe(false)
  })

  it("RN-265: o sem prazo pode voltar a ter dias, contados a partir de agora, e depois ficar sem prazo de novo", async () => {
    const t = montar()
    const { anuncioId } = await anuncioDoAdmin(t)
    const comDias = await t.cortesia.executar({ adminId: ADMIN_ID, anuncioId, planoCodigo: "DESTAQUE", dias: 30 })
    expect(comDias.ok).toBe(true)
    expect((await t.anuncios.buscarPorId(anuncioId))!.expiraEm).toEqual(new Date(t.relogio.agora().getTime() + 30 * DIA))
    const semPrazo = await t.cortesia.executar({ adminId: ADMIN_ID, anuncioId, planoCodigo: "DESTAQUE", dias: 0, semPrazo: true })
    expect(semPrazo.ok).toBe(true)
    expect((await t.anuncios.buscarPorId(anuncioId))!).toMatchObject({ expiraEm: FIM_SEM_PRAZO, planoCodigo: "DESTAQUE" })
  })

  it("RN-264: desativar e ativar mantém o anúncio sem prazo", async () => {
    const t = montar()
    const { anuncioId } = await anuncioDoAdmin(t)
    const ator = { usuarioId: ADMIN_ID, perfil: "ADMIN" as const }
    expect((await t.ativarOuDesativar.desativar(ator, anuncioId)).ok).toBe(true)
    expect(situacaoExibida("DESATIVADO", FIM_SEM_PRAZO, t.relogio.agora())).toBe("DESATIVADO")
    t.relogio.avancarDias(400)
    expect((await t.ativarOuDesativar.ativar(ator, anuncioId)).ok).toBe(true)
    expect((await t.anuncios.buscarPorId(anuncioId))!).toMatchObject({ situacao: "PUBLICADO", expiraEm: FIM_SEM_PRAZO })
  })

  it("RN-260: cobrança de 0 dias que não é cortesia não publica", async () => {
    const t = montar()
    const anuncioId = await anuncioDeOutro(t)
    const pagamentoId = await t.pagamentos.inserir({
      codigo: "PIXZERO001",
      anuncioId,
      usuarioId: "anunciante-1",
      planoCodigo: "SIMPLES",
      valorCentavos: 500,
      dias: DIAS_SEM_PRAZO,
      situacao: "PENDENTE",
      gateway: null,
      gatewayId: null,
      copiaECola: null,
      vencimentoEm: null,
      criadoEm: t.relogio.agora(),
      confirmadoEm: null,
      confirmadoPorId: null,
    })
    const r = await t.confirmar.executar({ pagamentoId, adminId: ADMIN_ID })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.codigo).toBe("SEM_PRAZO_SO_NA_CORTESIA")
    expect((await t.anuncios.buscarPorId(anuncioId))!.situacao).toBe("AGUARDANDO_PAGAMENTO")
  })
})

describe("Ordem no caderno e na vitrine (RN-263)", () => {
  it("dentro do mesmo plano, os pagos antes dos sem prazo; os planos seguem na frente", () => {
    expect(ORDEM_DO_CADERNO.map((o) => Object.keys(o)[0])).toEqual(["prioridade", "semPrazo", "expiraEm", "id"])
    expect(ORDEM_DO_CADERNO[1]).toEqual({ semPrazo: "asc" })
    expect(ORDEM_DA_VITRINE[0]).toEqual({ semPrazo: "asc" })
  })

  it("a marca do banco sai da data, a cada gravação", () => {
    const base = {
      ...conteudo,
      codigo: "ABC123",
      usuarioId: ADMIN_ID,
      situacao: "PUBLICADO" as const,
      planoCodigo: "SIMPLES" as const,
      prioridade: 0,
      publicadoEm: new Date("2026-11-27T12:00:00Z"),
    }
    expect(dadosDoAnuncio({ ...base, expiraEm: FIM_SEM_PRAZO }).semPrazo).toBe(true)
    expect(dadosDoAnuncio({ ...base, expiraEm: new Date("2026-12-27T12:00:00Z") }).semPrazo).toBe(false)
    expect(dadosDoAnuncio({ ...base, expiraEm: null }).semPrazo).toBe(false)
  })
})

describe("Google e aviso de mensagem (RN-266, RF-265)", () => {
  const publico: AnuncioPublicoDTO = {
    id: "a1",
    codigo: "ABC123",
    titulo: conteudo.titulo,
    texto: conteudo.texto,
    precoCentavos: conteudo.precoCentavos,
    estilo: ESTILO_PADRAO,
    planoCodigo: "SIMPLES",
    fotos: [],
    uf: "DF",
    cidadeCodigo: 5300108,
    categoriaNome: "Veículos",
    categoriaSlug: "veiculos",
    expiraEm: FIM_SEM_PRAZO,
  }

  it("RN-266: o anúncio sem prazo não leva data de validade do preço", () => {
    const cidade = { nome: "Brasília", uf: "DF" as const, slug: "brasilia" }
    const texto = JSON.stringify(dadosEstruturadosDoAnuncio({ anuncio: publico, cidade, base: "https://classificados.teste" }))
    expect(texto).toContain("\"price\"")
    expect(texto).not.toContain("priceValidUntil")
  })

  it("RF-265: o aviso de mensagem do anúncio do administrador leva ao Painel; o do anunciante, a Minha conta", async () => {
    const t = montar()
    t.usuarios.itens.set(ADMIN_ID, usuario(ADMIN_ID, "ADMIN"))
    t.usuarios.itens.set("anunciante-1", usuario("anunciante-1", "ANUNCIANTE"))
    const avisar = new AvisarMensagemNovaUseCase(t.usuarios, t.mensagens, t.correio, t.relogio, enderecosDeTeste)
    const mensagem = { nome: "Visitante Teste", contato: "(61) 90000-0000", texto: "Ainda está disponível?" }
    await avisar.executar({ id: "a-admin", codigo: "ADM001", titulo: "Bicicleta", usuarioId: ADMIN_ID }, mensagem)
    await avisar.executar({ id: "a-outro", codigo: "OUT001", titulo: "Bicicleta", usuarioId: "anunciante-1" }, mensagem)
    const [doAdmin, doAnunciante] = t.correio.enviadas
    expect(doAdmin.carta.botao).toEqual({ rotulo: "Ver a mensagem no Painel", url: "https://classificados.teste/painel/anuncios/a-admin#titulo-mensagens" })
    expect(doAnunciante.carta.botao).toEqual({ rotulo: "Ver a mensagem em Minha conta", url: "https://classificados.teste/minha-conta/anuncios/a-outro#titulo-mensagens" })
  })
})
