// APLICAÇÃO — porta dos avisos que vendem (feature 034: RF-350 a RF-352, RN-353).

export interface DonoDoAviso {
  nome: string
  email: string
  ativo: boolean
}

export interface AnuncioSemPix {
  id: string
  codigo: string
  titulo: string
  dono: DonoDoAviso
}

export interface AnuncioParado {
  id: string
  codigo: string
  titulo: string
  expiraEm: Date
  publicadoEm: Date
  visualizacoes: number
  planoCodigo: string
  dono: DonoDoAviso
}

export interface ContaSemAnuncio {
  id: string
  dono: DonoDoAviso
  banco: { simples: number; fotos: number }
}

/** RN-353: cada marca é gravada por atualização condicionada; falso quando outra rodada já marcou. */
export interface AvisosQueVendemRepository {
  /** RN-350: aguardando pagamento, nunca publicados, criados em [criadoDesde, criadoAte], sem o aviso. */
  semPix(criadoDesde: Date, criadoAte: Date, limite: number): Promise<AnuncioSemPix[]>
  marcarSemPix(anuncioId: string, agora: Date): Promise<boolean>
  desmarcarSemPix(anuncioId: string): Promise<void>

  /** RF-351 e RN-351: no ar, com prazo, publicados até `publicadoAte`, sem mensagem desde `semMensagemDesde`, com fim depois de `expiraDepoisDe`, sem o aviso deste prazo. */
  parados(janela: { agora: Date; publicadoAte: Date; semMensagemDesde: Date; expiraDepoisDe: Date }, limite: number): Promise<AnuncioParado[]>
  marcarParado(anuncioId: string, expiraEm: Date): Promise<boolean>
  desmarcarParado(anuncioId: string, expiraEm: Date): Promise<void>

  /** RN-352: anunciantes ativos, confirmados em [confirmadaDesde, confirmadaAte], sem nenhum anúncio, sem o aviso. */
  contasSemAnuncio(confirmadaDesde: Date, confirmadaAte: Date, limite: number): Promise<ContaSemAnuncio[]>
  marcarContaSemAnuncio(usuarioId: string, agora: Date): Promise<boolean>
  desmarcarContaSemAnuncio(usuarioId: string): Promise<void>
}
