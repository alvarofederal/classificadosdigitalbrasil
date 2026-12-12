// APLICAÇÃO — rodada diária dos avisos que vendem (feature 034: RF-350 a RF-352, RF-354, RN-353 a RN-357).
// Mesmo jeito do aviso de vencimento (feature 012): marca antes de enviar, desfaz a marca se o envio falhar.

import {
  AVISOS_QUE_VENDEM_POR_RODADA,
  diasNoAr,
  janelaDaContaSemAnuncio,
  janelaDoAnuncioParado,
  janelaDoAvisoDoPix,
  montarAvisoDeAnuncioParado,
  montarAvisoDeContaSemAnuncio,
  montarAvisoDePixPendente,
} from "@/domain/anuncio/avisos-que-vendem"
import { podeReceberEmail } from "@/domain/anuncio/vencimento"
import type { Carta } from "@/domain/shared/carta"
import { type Result, falha } from "@/domain/shared/result"
import type { AvisosQueVendemRepository, DonoDoAviso } from "../../ports/avisos"
import type { Correio, EnderecosDoSite } from "../../ports/correio"
import type { Relogio } from "../../ports/sistema"

export interface ContagemDoAviso {
  encontrados: number
  enviados: number
  /** RN-354: conta desativada ou e-mail de teste. */
  ignorados: number
  falhas: number
}

export interface ResumoDosAvisosQueVendem {
  /** RN-357: falso sem servidor de e-mail. */
  ligado: boolean
  semPix: ContagemDoAviso
  parados: ContagemDoAviso
  contasSemAnuncio: ContagemDoAviso
}

const zerada = (): ContagemDoAviso => ({ encontrados: 0, enviados: 0, ignorados: 0, falhas: 0 })

interface Item {
  rotulo: string
  dono: DonoDoAviso
  marcar(): Promise<boolean>
  desmarcar(): Promise<void>
  carta(): Carta
}

export class AvisosQueVendemUseCase {
  constructor(
    private readonly avisos: AvisosQueVendemRepository,
    private readonly correio: Correio,
    private readonly relogio: Relogio,
    private readonly enderecos: EnderecosDoSite,
  ) {}

  async executar(): Promise<ResumoDosAvisosQueVendem> {
    const resumo: ResumoDosAvisosQueVendem = { ligado: this.correio.ligado, semPix: zerada(), parados: zerada(), contasSemAnuncio: zerada() }
    // RN-357: sem servidor de e-mail, nada é enviado nem marcado.
    if (!this.correio.ligado) return resumo
    const agora = this.relogio.agora()
    const limite = AVISOS_QUE_VENDEM_POR_RODADA

    // RF-350
    const { criadoDesde, criadoAte } = janelaDoAvisoDoPix(agora)
    const semPix = await this.avisos.semPix(criadoDesde, criadoAte, limite)
    resumo.semPix = await this.rodada(
      semPix.map((a) => ({
        rotulo: `pix ${a.codigo}`,
        dono: a.dono,
        marcar: () => this.avisos.marcarSemPix(a.id, agora),
        desmarcar: () => this.avisos.desmarcarSemPix(a.id),
        carta: () => montarAvisoDePixPendente({ dono: a.dono, anuncio: a, linkDoAnuncio: this.enderecos.anuncioEmMinhaConta(a.id) }),
      })),
    )

    // RF-351
    const parados = await this.avisos.parados({ agora, ...janelaDoAnuncioParado(agora) }, limite)
    resumo.parados = await this.rodada(
      parados.map((a) => ({
        rotulo: `parado ${a.codigo}`,
        dono: a.dono,
        marcar: () => this.avisos.marcarParado(a.id, a.expiraEm),
        desmarcar: () => this.avisos.desmarcarParado(a.id, a.expiraEm),
        carta: () =>
          montarAvisoDeAnuncioParado({
            dono: a.dono,
            anuncio: { titulo: a.titulo, codigo: a.codigo, visualizacoes: a.visualizacoes, diasNoAr: diasNoAr(a.publicadoEm, agora), temFotos: a.planoCodigo !== "SIMPLES" },
            linkDoAnuncio: this.enderecos.anuncioEmMinhaConta(a.id),
            linkDaPagina: this.enderecos.paginaDoAnuncio(a.codigo),
          }),
      })),
    )

    // RF-352
    const { confirmadaDesde, confirmadaAte } = janelaDaContaSemAnuncio(agora)
    const contas = await this.avisos.contasSemAnuncio(confirmadaDesde, confirmadaAte, limite)
    resumo.contasSemAnuncio = await this.rodada(
      contas.map((c) => ({
        rotulo: `conta ${c.id}`,
        dono: c.dono,
        marcar: () => this.avisos.marcarContaSemAnuncio(c.id, agora),
        desmarcar: () => this.avisos.desmarcarContaSemAnuncio(c.id),
        carta: () => montarAvisoDeContaSemAnuncio({ dono: c.dono, banco: c.banco, linkDoNovoAnuncio: this.enderecos.novoAnuncio() }),
      })),
    )
    return resumo
  }

  /** Um de cada vez, para não estourar o limite de envio do provedor. */
  private async rodada(itens: Item[]): Promise<ContagemDoAviso> {
    const contagem = zerada()
    contagem.encontrados = itens.length
    for (const item of itens) {
      // RN-353: marca antes de enviar; se outra rodada marcou primeiro, este já é dela.
      if (!(await item.marcar())) continue
      // RN-354: fica marcado sem envio, para não voltar toda rodada.
      if (!item.dono.ativo || !podeReceberEmail(item.dono.email)) {
        contagem.ignorados++
        continue
      }
      const envio = await this.enviar(item)
      if (envio.ok) {
        contagem.enviados++
        continue
      }
      // RN-353: desfaz a marca para tentar de novo na rodada seguinte. No log, só o código ou o id.
      await item.desmarcar()
      contagem.falhas++
      console.error("[avisos que vendem] não enviado", item.rotulo, envio.codigo, envio.mensagem)
    }
    return contagem
  }

  private async enviar(item: Item): Promise<Result<unknown>> {
    try {
      return await this.correio.enviar({ nome: item.dono.nome, email: item.dono.email }, item.carta())
    } catch (erro) {
      return falha("ENVIO_FALHOU", erro instanceof Error ? erro.message : String(erro))
    }
  }
}
