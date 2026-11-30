// Feature 027: o administrador corrige o e-mail de uma conta (RF-280, RF-281, RN-281 a RN-284). Dados inventados.
import { describe, expect, it } from "vitest"
import type { UsuarioRegistro } from "@/application/ports/acesso"
import { CorrigirEmailPeloAdministradorUseCase } from "@/application/use-cases/admin/corrigir-email"
import { FINALIDADES_DO_CODIGO } from "@/domain/usuario/codigo-por-email"
import { CadastrosSemConfirmacaoEmMemoria, CodigosPorEmailEmMemoria, RelogioFixo, UsuariosEmMemoria } from "../fakes"

const CONFIRMADO_EM = new Date("2026-11-09T12:00:00Z")

function conta(id: string, email: string, confirmado = true): UsuarioRegistro {
  return {
    id,
    nome: "Conta Teste",
    cpf: id === "dono" ? "52998224725" : "11144477735",
    email,
    celular: "61900000000",
    uf: "DF",
    cidadeCodigo: 5300108,
    senhaHash: "hash:segredo",
    perfil: "ANUNCIANTE",
    ativo: true,
    deveTrocarSenha: false,
    aceitouTermosEm: null,
    emailConfirmadoEm: confirmado ? CONFIRMADO_EM : null,
  }
}

function montar() {
  const usuarios = new UsuariosEmMemoria()
  const codigos = new CodigosPorEmailEmMemoria()
  const cadastros = new CadastrosSemConfirmacaoEmMemoria(usuarios)
  const relogio = new RelogioFixo(new Date("2026-11-30T15:00:00Z"))
  usuarios.itens.set("dono", conta("dono", "fulano.errado1@exemplo.com"))
  usuarios.itens.set("outro", conta("outro", "ocupado@exemplo.com"))
  return { usuarios, codigos, cadastros, relogio, corrigir: new CorrigirEmailPeloAdministradorUseCase(usuarios, codigos, relogio, cadastros) }
}

describe("Corrigir o e-mail pelo Painel (RF-280, RF-281)", () => {
  it("grava o endereço certo, em minúsculas e sem espaços", async () => {
    const t = montar()
    const r = await t.corrigir.executar("dono", "  Fulano@Exemplo.com ")
    expect(r).toEqual({ ok: true, valor: { email: "fulano@exemplo.com" } })
    expect((await t.usuarios.buscarPorEmail("fulano@exemplo.com"))?.id).toBe("dono")
  })

  it("RN-282 e RN-284: a confirmação, a senha e o resto da conta ficam como estavam", async () => {
    const t = montar()
    await t.corrigir.executar("dono", "fulano@exemplo.com")
    expect(await t.usuarios.buscarPorId("dono")).toMatchObject({ emailConfirmadoEm: CONFIRMADO_EM, senhaHash: "hash:segredo", ativo: true })
    t.usuarios.itens.set("novo", { ...conta("novo", "novato.erado@exemplo.com", false), cpf: "39053344705" })
    await t.corrigir.executar("novo", "novato@exemplo.com")
    expect((await t.usuarios.buscarPorId("novo"))!.emailConfirmadoEm).toBeNull()
  })
})

describe("O que é recusado (RN-281)", () => {
  it("endereço inválido, igual ao atual ou já usado em outra conta, também escrito de outro jeito", async () => {
    const t = montar()
    for (const [digitado, mensagem] of [
      ["fulano@", "Informe um e-mail válido."],
      ["fulano.errado1@exemplo.com", "Este já é o e-mail da conta."],
      ["ocupado@exemplo.com", "Já existe uma conta com este e-mail."],
      ["OCUPADO@exemplo.com", "Já existe uma conta com este e-mail."],
    ] as const) {
      const r = await t.corrigir.executar("dono", digitado)
      expect(r.ok).toBe(false)
      if (!r.ok) expect(r.campos?.email).toBe(mensagem)
    }
    expect((await t.usuarios.buscarPorId("dono"))!.email).toBe("fulano.errado1@exemplo.com")
  })

  it("conta que não existe", async () => {
    const t = montar()
    const r = await t.corrigir.executar("ninguem", "fulano@exemplo.com")
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.codigo).toBe("NAO_ENCONTRADO")
  })
})

describe("O que foi mandado ao endereço antigo deixa de valer (RN-283)", () => {
  it("encerra os códigos em aberto das três finalidades e o link de continuar ou desistir", async () => {
    const t = montar()
    for (const finalidade of FINALIDADES_DO_CODIGO) {
      await t.codigos.inserir({
        usuarioId: "dono",
        finalidade,
        email: "fulano.errado1@exemplo.com",
        codigoHash: "hash",
        tentativas: 0,
        expiraEm: new Date("2026-11-30T15:15:00Z"),
        encerradoEm: null,
        criadoEm: new Date("2026-11-30T14:58:00Z"),
      })
    }
    t.cadastros.contatos.set("dono", { hash: "h", enviadoEm: new Date("2026-11-29T12:00:00Z") })
    await t.corrigir.executar("dono", "fulano@exemplo.com")
    expect(t.codigos.itens.every((c) => c.encerradoEm?.getTime() === t.relogio.agora().getTime())).toBe(true)
    expect(t.cadastros.contatos.has("dono")).toBe(false)
  })
})
