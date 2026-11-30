// APLICAÇÃO — o administrador corrige o e-mail de uma conta (feature 027: RF-280, RF-281, RN-281 a RN-284; ADR-28).

import { type Result, falha, falhaDeValidacao, ok } from "@/domain/shared/result"
import { FINALIDADES_DO_CODIGO } from "@/domain/usuario/codigo-por-email"
import { emailValido } from "@/domain/usuario/usuario"
import type { CadastroSemConfirmacaoRepository, CodigoPorEmailRepository, UsuarioRepository } from "../../ports/acesso"
import type { Relogio } from "../../ports/sistema"

/**
 * RF-280: quem tem a conta com o e-mail errado não consegue trocar sozinho (sem senha e sem receber o código);
 * o administrador corrige. RN-282 e RN-284: a confirmação, a senha, as sessões e os anúncios ficam como estão.
 */
export class CorrigirEmailPeloAdministradorUseCase {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly codigosPorEmail: Pick<CodigoPorEmailRepository, "encerrarEmAberto">,
    private readonly relogio: Relogio,
    /** Feature 024: o link de continuar ou desistir foi para o endereço antigo. */
    private readonly cadastros?: Pick<CadastroSemConfirmacaoRepository, "limparContato">,
  ) {}

  async executar(usuarioId: string, emailDigitado: string): Promise<Result<{ email: string }>> {
    const usuario = await this.usuarios.buscarPorId(usuarioId)
    if (!usuario) return falha("NAO_ENCONTRADO", "Conta não encontrada.")
    const email = emailDigitado.trim().toLowerCase()
    // RN-281: válido, diferente do atual e livre, também escrito de outro jeito (RN-155).
    if (!emailValido(email)) return falhaDeValidacao({ email: "Informe um e-mail válido." })
    if (email === usuario.email) return falhaDeValidacao({ email: "Este já é o e-mail da conta." })
    if (await this.usuarios.existeEmail(email, usuario.id)) return falhaDeValidacao({ email: "Já existe uma conta com este e-mail." })

    await this.usuarios.atualizar({ ...usuario, email })
    // RN-283: o que foi mandado ao endereço antigo deixa de valer.
    const agora = this.relogio.agora()
    for (const finalidade of FINALIDADES_DO_CODIGO) await this.codigosPorEmail.encerrarEmAberto(usuario.id, finalidade, agora)
    await this.cadastros?.limparContato(usuario.id)
    return ok({ email })
  }
}
