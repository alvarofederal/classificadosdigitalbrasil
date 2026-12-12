// INFRAESTRUTURA — consultas e marcas dos avisos que vendem (feature 034: RF-350 a RF-352, RN-350 a RN-353).

import type { AvisosQueVendemRepository } from "@/application/ports/avisos"
import type { PrismaClient } from "@/generated/prisma"

const DONO = { select: { nome: true, email: true, ativo: true } } as const

export class PrismaAvisosQueVendemRepository implements AvisosQueVendemRepository {
  constructor(private readonly db: PrismaClient) {}

  async semPix(criadoDesde: Date, criadoAte: Date, limite: number) {
    const linhas = await this.db.anuncio.findMany({
      // RN-350: aguardando pagamento e nunca publicado; o renovado que ficou sem Pix já teve o aviso de vencimento.
      where: { situacao: "AGUARDANDO_PAGAMENTO", publicadoEm: null, criadoEm: { gte: criadoDesde, lte: criadoAte }, avisoDePixPendenteEm: null },
      select: { id: true, codigo: true, titulo: true, usuario: DONO },
      orderBy: [{ criadoEm: "asc" }, { id: "asc" }],
      take: limite,
    })
    return linhas.map((l) => ({ id: l.id, codigo: l.codigo, titulo: l.titulo, dono: l.usuario }))
  }

  async marcarSemPix(anuncioId: string, agora: Date) {
    const { count } = await this.db.anuncio.updateMany({
      where: { id: anuncioId, situacao: "AGUARDANDO_PAGAMENTO", publicadoEm: null, avisoDePixPendenteEm: null },
      data: { avisoDePixPendenteEm: agora },
    })
    return count === 1
  }

  async desmarcarSemPix(anuncioId: string) {
    await this.db.anuncio.updateMany({ where: { id: anuncioId }, data: { avisoDePixPendenteEm: null } })
  }

  async parados(janela: { agora: Date; publicadoAte: Date; semMensagemDesde: Date; expiraDepoisDe: Date }, limite: number) {
    const linhas = await this.db.anuncio.findMany({
      where: {
        situacao: "PUBLICADO",
        // RN-351: o sem prazo do administrador não recebe.
        semPrazo: false,
        publicadoEm: { lte: janela.publicadoAte },
        expiraEm: { gt: janela.expiraDepoisDe },
        mensagens: { none: { criadoEm: { gte: janela.semMensagemDesde } } },
        // Sem aviso deste prazo: a marca é um fim de prazo; uma marca já passada é de um prazo anterior (como na 012).
        OR: [{ avisoDeParadoPara: null }, { avisoDeParadoPara: { lt: janela.agora } }],
      },
      select: { id: true, codigo: true, titulo: true, expiraEm: true, publicadoEm: true, visualizacoes: true, planoCodigo: true, usuario: DONO },
      orderBy: [{ publicadoEm: "asc" }, { id: "asc" }],
      take: limite,
    })
    return linhas.flatMap((l) =>
      l.expiraEm && l.publicadoEm
        ? [
            {
              id: l.id,
              codigo: l.codigo,
              titulo: l.titulo,
              expiraEm: l.expiraEm,
              publicadoEm: l.publicadoEm,
              visualizacoes: l.visualizacoes,
              planoCodigo: l.planoCodigo,
              dono: l.usuario,
            },
          ]
        : [],
    )
  }

  async marcarParado(anuncioId: string, expiraEm: Date) {
    const { count } = await this.db.anuncio.updateMany({
      where: { id: anuncioId, situacao: "PUBLICADO", expiraEm, OR: [{ avisoDeParadoPara: null }, { avisoDeParadoPara: { not: expiraEm } }] },
      data: { avisoDeParadoPara: expiraEm },
    })
    return count === 1
  }

  async desmarcarParado(anuncioId: string, expiraEm: Date) {
    await this.db.anuncio.updateMany({ where: { id: anuncioId, avisoDeParadoPara: expiraEm }, data: { avisoDeParadoPara: null } })
  }

  async contasSemAnuncio(confirmadaDesde: Date, confirmadaAte: Date, limite: number) {
    const linhas = await this.db.usuario.findMany({
      where: {
        perfil: "ANUNCIANTE",
        ativo: true,
        emailConfirmadoEm: { gte: confirmadaDesde, lte: confirmadaAte },
        avisoSemAnuncioEm: null,
        // RN-352: nenhum anúncio, em nenhuma situação.
        anuncios: { none: {} },
      },
      select: { id: true, nome: true, email: true, ativo: true, bancoDiasSimples: true, bancoDiasFotos: true },
      orderBy: [{ emailConfirmadoEm: "asc" }, { id: "asc" }],
      take: limite,
    })
    return linhas.map((l) => ({
      id: l.id,
      dono: { nome: l.nome, email: l.email, ativo: l.ativo },
      banco: { simples: l.bancoDiasSimples, fotos: l.bancoDiasFotos },
    }))
  }

  async marcarContaSemAnuncio(usuarioId: string, agora: Date) {
    const { count } = await this.db.usuario.updateMany({ where: { id: usuarioId, avisoSemAnuncioEm: null }, data: { avisoSemAnuncioEm: agora } })
    return count === 1
  }

  async desmarcarContaSemAnuncio(usuarioId: string) {
    await this.db.usuario.updateMany({ where: { id: usuarioId }, data: { avisoSemAnuncioEm: null } })
  }
}
