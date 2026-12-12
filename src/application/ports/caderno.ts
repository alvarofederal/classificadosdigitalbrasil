// APLICAÇÃO — portas do caderno: categorias, planos, anúncios, fotos, mensagens, pagamentos, gateway, chamados e configuração.

import type { EstiloDoAnuncio, Situacao } from "@/domain/anuncio/anuncio"
import type { ResultadoDoAnuncio } from "@/domain/anuncio/resultado"
import type { Categoria } from "@/domain/categoria/categoria"
import type { Assunto, SituacaoDoChamado } from "@/domain/chamado/chamado"
import type { NovaMensagem } from "@/domain/mensagem/mensagem"
import type { OrigemDoPagamento, SituacaoDoPagamento } from "@/domain/pagamento/pagamento"
import type { CodigoDoPlano, Plano } from "@/domain/plano/plano"

// ── Categorias ──

export interface CategoriaRepository {
  listar(): Promise<Categoria[]>
  buscarPorId(id: string): Promise<Categoria | null>
  existeSlug(slug: string, excetoId?: string): Promise<boolean>
  inserir(categoria: Omit<Categoria, "id">): Promise<string>
  atualizar(categoria: Categoria): Promise<void>
  remover(id: string): Promise<void>
  contarAnuncios(id: string): Promise<number>
}

// ── Planos (feature 003) ──

export interface PlanoRepository {
  listar(): Promise<Plano[]>
  buscar(codigo: string): Promise<Plano | null>
  salvar(plano: Plano): Promise<void>
}

// ── Anúncios ──

export interface AnuncioRegistro {
  id: string
  codigo: string
  usuarioId: string
  categoriaId: string
  uf: string
  cidadeCodigo: number
  titulo: string
  texto: string
  precoCentavos: number | null
  estilo: EstiloDoAnuncio
  situacao: Situacao
  planoCodigo: CodigoDoPlano
  prioridade: number
  publicadoEm: Date | null
  expiraEm: Date | null
  /** Feature 026 (RF-270): até 3 preços que já estiveram no ar, do mais antigo ao mais recente; sem o campo, nenhum. */
  precosAnteriores?: number[]
}

export interface AnuncioRepository {
  buscarPorId(id: string): Promise<AnuncioRegistro | null>
  existeCodigo(codigo: string): Promise<boolean>
  inserir(anuncio: Omit<AnuncioRegistro, "id">): Promise<string>
  atualizar(anuncio: AnuncioRegistro): Promise<void>
  buscarPorCodigo(codigo: string): Promise<AnuncioRegistro | null>
  /** RF-75: soma uma visita ao total do anúncio (feature 013: só a visita que conta, RN-130). */
  somarVisita(codigo: string): Promise<void>
  /** Feature 021 (RN-211): grava a resposta do "Fechou negócio?", com a data; vale a última. */
  registrarResultado(anuncioId: string, resultado: ResultadoDoAnuncio, quando: Date): Promise<void>
}

// ── Aviso de vencimento (feature 012, ADR-17) ──

export interface AnuncioAVencer {
  id: string
  codigo: string
  titulo: string
  expiraEm: Date
  visualizacoes: number
  /** Feature 034 (RF-353): mensagens recebidas desde sempre. */
  mensagens?: number
  dono: { nome: string; email: string; ativo: boolean }
}

export interface AvisosDeVencimentoRepository {
  /** Anúncios no ar com fim em (agora, ate] que ainda não foram avisados desse fim; os que saem antes vêm primeiro. */
  aVencer(agora: Date, ate: Date, limite: number): Promise<AnuncioAVencer[]>
  /** RN-120: marca o aviso deste fim. Falso se o fim mudou ou outra rodada já marcou. */
  marcarAvisado(anuncioId: string, expiraEm: Date): Promise<boolean>
  /** RN-121: desfaz a marca deste fim, para o anúncio voltar na rodada seguinte. */
  desmarcar(anuncioId: string, expiraEm: Date): Promise<void>
}

// ── Guarda dos vencidos (feature 018, ADR-24) ──

export interface AnuncioAApagar {
  id: string
  codigo: string
}

export interface CortesDaLimpeza {
  /** RN-182: publicado ou desativado com o fim do prazo até aqui. */
  vencidosAte: Date
  /** RN-184: aguardando pagamento e criado até aqui. */
  criadosAte: Date
}

export interface AnuncioParaAvisarAntesDeApagar {
  id: string
  codigo: string
  titulo: string
  expiraEm: Date
  dono: { nome: string; email: string; ativo: boolean }
}

export interface GuardaDosVencidosRepository {
  /** RN-183: apaga as mensagens dos anúncios publicados ou desativados com o fim do prazo até o corte, numa instrução só; devolve quantas. */
  apagarMensagensDeVencidos(vencidosAte: Date): Promise<number>
  /** RF-182: vencidos e nunca publicados dentro dos cortes, os mais antigos primeiro. Removidos e apagados não entram (RN-188). */
  aApagar(cortes: CortesDaLimpeza, limite: number): Promise<AnuncioAApagar[]>
  /**
   * RN-185: deixa só o registro mínimo e apaga fotos, mensagens e visitas por pessoa, se o anúncio ainda estiver dentro dos cortes
   * (renovado no meio do caminho fica de fora). Devolve os `publicId` das fotos apagadas, ou null se não apagou.
   */
  apagar(anuncioId: string, cortes: CortesDaLimpeza, quando: Date): Promise<{ publicIds: string[] } | null>
  /** RF-183: vencidos com o fim do prazo em (vencidosAte, avisarAte] ainda não avisados deste fim; os que vencem antes vêm primeiro. */
  aAvisar(params: { vencidosAte: Date; avisarAte: Date }, limite: number): Promise<AnuncioParaAvisarAntesDeApagar[]>
  /** RN-187: marca o aviso deste fim de prazo. Falso se o fim mudou ou outra rodada já marcou. */
  marcarAvisado(anuncioId: string, expiraEm: Date): Promise<boolean>
  /** RN-187: desfaz a marca deste fim, para o anúncio voltar na rodada seguinte. */
  desmarcar(anuncioId: string, expiraEm: Date): Promise<void>
}

// ── Fotos (ADR-05: upload direto e assinado ao Cloudinary) ──

export interface FotoRegistro {
  id: string
  anuncioId: string
  url: string
  publicId: string
  ordem: number
}

export interface NovaFoto {
  url: string
  publicId: string
}

export interface FotoRepository {
  listar(anuncioId: string): Promise<FotoRegistro[]>
  adicionar(anuncioId: string, fotos: NovaFoto[]): Promise<void>
  reordenar(anuncioId: string, idsNaOrdem: string[]): Promise<void>
  remover(fotoId: string): Promise<void>
}

export interface AssinaturaDeUpload {
  url: string
  campos: Record<string, string>
}

export interface FotoStorage {
  pastaDoAnuncio(anuncioId: string): string
  assinarUploads(pasta: string, quantidade: number): AssinaturaDeUpload[]
  pertenceAPasta(foto: NovaFoto, pasta: string): boolean
  remover(publicIds: string[]): Promise<void>
}

// ── Mensagens ──

export interface MensagemRepository {
  inserir(anuncioId: string, mensagem: NovaMensagem): Promise<void>
  contarDoContatoDesde(anuncioId: string, contato: string, desde: Date): Promise<number>
  /** RN-101: quantas mensagens o anúncio recebeu desde o instante informado. */
  contarDoAnuncioDesde(anuncioId: string, desde: Date): Promise<number>
  marcarComoLidas(anuncioId: string): Promise<void>
}

// ── Pagamentos ──

export interface PagamentoRegistro {
  id: string
  codigo: string
  anuncioId: string
  usuarioId: string
  planoCodigo: CodigoDoPlano
  valorCentavos: number
  dias: number
  situacao: SituacaoDoPagamento
  gateway: OrigemDoPagamento
  gatewayId: string | null
  copiaECola: string | null
  vencimentoEm: Date | null
  criadoEm: Date
  confirmadoEm: Date | null
  confirmadoPorId: string | null
}

export interface PagamentoRepository {
  buscarPorId(id: string): Promise<PagamentoRegistro | null>
  buscarPorCodigo(codigo: string): Promise<PagamentoRegistro | null>
  pendenteDoAnuncio(anuncioId: string): Promise<PagamentoRegistro | null>
  existeCodigo(codigo: string): Promise<boolean>
  inserir(pagamento: Omit<PagamentoRegistro, "id">): Promise<string>
  cancelar(pagamentoId: string): Promise<void>
  cancelarPendentesDoAnuncio(anuncioId: string): Promise<void>
  /**
   * Confirma o pagamento e publica o anúncio na mesma transação (RN-22).
   * Devolve false se o pagamento já não estava pendente (RN-81: aviso repetido não confirma duas vezes).
   */
  confirmarEPublicar(pagamento: PagamentoRegistro, anuncio: AnuncioRegistro): Promise<boolean>
}

// ── Gateway de Pix automático (feature 006, ADR-12) ──

export interface CobrancaNoGateway {
  gatewayId: string
  copiaECola: string
  vencimentoEm: Date
}

export type SituacaoNoGateway = "APROVADO" | "PENDENTE" | "RECUSADO"

export interface PagamentoNoGateway {
  gatewayId: string
  situacao: SituacaoNoGateway
  valorCentavos: number
  /** O código da nossa cobrança, enviado como referência externa. */
  referencia: string | null
}

/** RN-87 e RN-88: o que o gateway respondeu ao pedido de cancelar uma cobrança. */
export type CancelamentoNoGateway = "CANCELADA" | "JA_PAGA" | "FALHOU"

export interface GatewayPix {
  readonly nome: "MERCADO_PAGO"
  criarCobranca(params: { referencia: string; valorCentavos: number; descricao: string; emailDoPagador: string; vencimentoEm: Date }): Promise<CobrancaNoGateway>
  consultar(gatewayId: string): Promise<PagamentoNoGateway>
  /**
   * RN-87: cancela a cobrança no gateway, para o Pix deixar de ser pagável. Nunca lança.
   * "CANCELADA" também vale para cobrança que já não pode ser paga (vencida, recusada, inexistente);
   * "JA_PAGA" quando o dinheiro já entrou; "FALHOU" quando o gateway não respondeu.
   */
  cancelar(gatewayId: string): Promise<CancelamentoNoGateway>
}

// ── Chamados (feature 004) ──

export interface ChamadoRegistro {
  id: string
  protocolo: string
  nome: string
  email: string
  telefone: string
  assunto: Assunto
  mensagem: string
  anuncioCodigo: string | null
  situacao: SituacaoDoChamado
  notaInterna: string | null
  criadoEm: Date
  resolvidoEm: Date | null
}

export interface ChamadoRepository {
  inserir(chamado: Omit<ChamadoRegistro, "id">): Promise<string>
  existeProtocolo(protocolo: string): Promise<boolean>
  contarDoEmailDesde(email: string, desde: Date): Promise<number>
  buscarPorId(id: string): Promise<ChamadoRegistro | null>
  atualizar(chamado: ChamadoRegistro): Promise<void>
}

// ── Configuração (recebedor do Pix estático) ──

export interface Configuracao {
  pixChave: string
  pixNome: string
  pixCidade: string
}

export interface ConfiguracaoRepository {
  obter(): Promise<Configuracao>
  salvar(configuracao: Configuracao): Promise<void>
  /** Feature 017 (RF-174): o presente de boas-vindas está ligado? */
  presenteLigado(): Promise<boolean>
  ligarPresente(ligado: boolean): Promise<void>
  /** Feature 015 (RF-256, RN-255): os convites estão ligados? */
  convitesLigados(): Promise<boolean>
  ligarConvites(ligado: boolean): Promise<void>
}
