// APLICAÇÃO — consultas de leitura (CQRS leve): DTOs prontos para a tela, sem regra de negócio.
// A infraestrutura implementa com Prisma; a apresentação só conhece estes contratos.

import type { EstiloDoAnuncio, Situacao, SituacaoExibida } from "@/domain/anuncio/anuncio"
import type { ResultadoDoAnuncio } from "@/domain/anuncio/resultado"
import type { CanalDoConvite } from "@/domain/convite/convite"
import type { MotivoDoMovimento, SaldoDoBanco, TipoDeDia } from "@/domain/banco/banco-de-dias"
import type { Categoria } from "@/domain/categoria/categoria"
import type { Assunto, SituacaoDoChamado } from "@/domain/chamado/chamado"
import type { OrigemDoPagamento, SituacaoDoPagamento } from "@/domain/pagamento/pagamento"
import type { CodigoDoPlano, Plano } from "@/domain/plano/plano"
import type { Perfil } from "@/domain/usuario/usuario"

export interface Pagina<T> {
  itens: T[]
  total: number
  pagina: number
  porPagina: number
}

// ── Site público (RNF-01: anúncios sempre de UMA cidade + UMA seção; exceção: vitrine, limitada) ──

export interface AnuncioPublicoDTO {
  id: string
  codigo: string
  titulo: string
  texto: string
  precoCentavos: number | null
  estilo: EstiloDoAnuncio
  planoCodigo: CodigoDoPlano
  fotos: Array<{ id: string; url: string }>
  uf: string
  cidadeCodigo: number
  categoriaNome: string
  categoriaSlug: string
  expiraEm: Date | null
  /** Feature 026 (RF-271 a RF-273): preços que já estiveram no ar, do mais antigo ao mais recente. */
  precosAnteriores?: number[]
}

export interface ClassificadosQuery {
  categoriasAtivas(): Promise<Categoria[]>
  /** Tabela de preços da capa (RF-45). */
  planosAVenda(): Promise<Plano[]>
  /** categoriaId → anúncios no ar naquela cidade. */
  contagemPorCategoria(cidadeCodigo: number, agora: Date): Promise<Record<string, number>>
  anunciosDaCategoria(params: { cidadeCodigo: number; categoriaId: string; pagina: number; porPagina: number; agora: Date }): Promise<Pagina<AnuncioPublicoDTO>>
  /** Página da cidade: os primeiros anúncios de cada seção, uma consulta por seção (RNF-01). */
  primeirosPorSecao(params: { cidadeCodigo: number; categoriaIds: string[]; limite: number; agora: Date }): Promise<Record<string, AnuncioPublicoDTO[]>>
  /** Só devolve se o anúncio estiver no ar. */
  anuncioNoAr(codigo: string, agora: Date): Promise<AnuncioPublicoDTO | null>
  /** Vitrine da capa (RF-47): plano Vitrine no ar, de qualquer cidade. */
  vitrine(agora: Date, limite: number): Promise<AnuncioPublicoDTO[]>
  cidadesComAnuncios(agora: Date, limite: number): Promise<Array<{ uf: string; cidadeCodigo: number; total: number }>>
  combinacoesNoAr(agora: Date): Promise<Array<{ uf: string; cidadeCodigo: number; categoriaSlug: string }>>
  /** Sitemap (RF-110, RN-114): só o código e a data de publicação, os mais recentes primeiro. */
  anunciosNoArDoSitemap(agora: Date, limite: number): Promise<Array<{ codigo: string; publicadoEm: Date | null }>>
}

// ── Área do anunciante ──

export interface PagamentoResumoDTO {
  id: string
  codigo: string
  planoCodigo: CodigoDoPlano
  valorCentavos: number
  dias: number
  situacao: SituacaoDoPagamento
  gateway: OrigemDoPagamento
  copiaECola: string | null
  vencimentoEm: Date | null
  criadoEm: Date
  confirmadoEm: Date | null
}

export interface MeuAnuncioDTO {
  id: string
  codigo: string
  categoriaId: string
  categoriaNome: string
  categoriaSlug: string
  uf: string
  cidadeCodigo: number
  titulo: string
  texto: string
  precoCentavos: number | null
  estilo: EstiloDoAnuncio
  planoCodigo: CodigoDoPlano
  situacao: Situacao
  publicadoEm: Date | null
  expiraEm: Date | null
  criadoEm: Date
  visualizacoes: number
  fotos: Array<{ id: string; url: string }>
  mensagensNaoLidas: number
  totalMensagens: number
  pagamentoPendente: PagamentoResumoDTO | null
}

export interface MensagemDTO {
  id: string
  nome: string
  contato: string
  texto: string
  lida: boolean
  criadoEm: Date
}

export interface MeuAnuncioDetalheDTO extends MeuAnuncioDTO {
  mensagens: MensagemDTO[]
  pagamentos: PagamentoResumoDTO[]
  /** Feature 021: a resposta do "Fechou negócio?"; null = sem resposta. */
  resultado: ResultadoDoAnuncio | null
  resultadoEm: Date | null
}

export interface PerfilDTO {
  nome: string
  cpf: string | null
  email: string
  celular: string
  uf: string
  cidadeCodigo: number
  criadoEm: Date
  /** RF-154: e-mail novo esperando o código; null = nenhuma troca em andamento. */
  emailNovoPendente: string | null
}

/** Feature 017 (RF-171): uma linha do extrato do banco. */
export interface MovimentoDoBancoDTO {
  id: string
  tipo: TipoDeDia
  /** Positivo entrou, negativo saiu. */
  dias: number
  motivo: MotivoDoMovimento
  criadoEm: Date
  /** Feature 018: `apagado` = só o código ficou (RN-185). */
  anuncio: { id: string; codigo: string; titulo: string; apagado: boolean } | null
}

export interface MinhaContaQuery {
  meusAnuncios(usuarioId: string): Promise<MeuAnuncioDTO[]>
  meuAnuncio(usuarioId: string, anuncioId: string): Promise<MeuAnuncioDetalheDTO | null>
  perfil(usuarioId: string, agora: Date): Promise<PerfilDTO | null>
  /** RF-170 */
  saldoDoBanco(usuarioId: string): Promise<SaldoDoBanco>
  /** RF-171: os movimentos mais recentes primeiro. */
  extratoDoBanco(usuarioId: string, limite: number): Promise<MovimentoDoBancoDTO[]>
  /** Feature 015 (RF-250): os convites que a conta fez, os mais novos primeiro. */
  convites(usuarioId: string): Promise<ConviteDTO[]>
}

/** Feature 015: um convite na lista de quem convidou. */
export interface ConviteDTO {
  id: string
  canal: CanalDoConvite
  emailDestino: string | null
  criadoEm: Date
  expiraEm: Date
  aceitoEm: Date | null
  premiadoEm: Date | null
  canceladoEm: Date | null
  /** Primeiro nome de quem criou a conta pelo convite. */
  convidado: string | null
}

// ── Painel do administrador ──

export interface ResumoDoPainelDTO {
  usuarios: number
  anunciosNoAr: number
  aguardandoPagamento: number
  pagamentosConfirmados: number
  valorRecebidoCentavos: number
  chamadosAbertos: number
  /** Feature 021 (RF-213): quantos anúncios têm cada resposta do "Fechou negócio?". */
  resultados: Record<ResultadoDoAnuncio, number>
  /** Feature 015 (RF-256): convites enviados (fora os cancelados), aceitos e premiados. */
  convites: { enviados: number; aceitos: number; premiados: number }
}

export type FiltroDePagamento = "TODOS" | "PAGOS" | "PENDENTES" | "SEM_PAGAMENTO"

export interface UsuarioAdminDTO {
  id: string
  nome: string
  email: string
  celular: string
  uf: string
  cidadeCodigo: number
  perfil: Perfil
  ativo: boolean
  criadoEm: Date
  /** RF-156 */
  emailConfirmado: boolean
  /** Feature 024 (RF-246): quando saiu o e-mail de continuar ou desistir; null = não saiu. */
  contatoEnviadoEm: Date | null
  /** RF-175 */
  banco: SaldoDoBanco
  totalAnuncios: number
  pagamentosConfirmados: number
  valorPagoCentavos: number
  pagamentosPendentes: number
  ultimoPagamentoEm: Date | null
}

export interface FiltroDeAnuncios {
  pagina: number
  porPagina: number
  /** AAAA-MM-DD, no fuso de Brasília, aplicado à data de criação. */
  dataInicial: string | null
  dataFinal: string | null
  uf: string | null
  cidadeCodigo: number | null
  categoriaId: string | null
  situacao: SituacaoExibida | null
  /** Feature 025 (RF-263): "Só os meus", os anúncios da conta do administrador. */
  usuarioId?: string | null
}

export interface AnuncioAdminDTO {
  id: string
  codigo: string
  titulo: string
  categoriaNome: string
  planoCodigo: CodigoDoPlano
  uf: string
  cidadeCodigo: number
  anuncianteNome: string
  anuncianteEmail: string
  situacao: Situacao
  publicadoEm: Date | null
  expiraEm: Date | null
  criadoEm: Date
  totalFotos: number
  pagamentoPendente: { id: string; codigo: string; valorCentavos: number } | null
}

export interface AnuncioDoPainelDTO extends MeuAnuncioDetalheDTO {
  anunciante: { id: string; nome: string; email: string; celular: string }
  /** Feature 018 (RF-184): quando a rodada diária apagou o anúncio; null = não apagado. */
  apagadoEm: Date | null
}

export interface CategoriaAdminDTO extends Categoria {
  totalAnuncios: number
}

export interface ChamadoDTO {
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

export interface PainelQuery {
  resumo(agora: Date): Promise<ResumoDoPainelDTO>
  usuarios(params: { pagina: number; porPagina: number; busca: string | null; pagamento: FiltroDePagamento }): Promise<Pagina<UsuarioAdminDTO>>
  anuncios(filtro: FiltroDeAnuncios, agora: Date): Promise<Pagina<AnuncioAdminDTO>>
  anuncio(id: string): Promise<AnuncioDoPainelDTO | null>
  categorias(): Promise<CategoriaAdminDTO[]>
  planos(): Promise<Plano[]>
  chamados(params: { pagina: number; porPagina: number; situacao: SituacaoDoChamado | null; assunto: Assunto | null }): Promise<Pagina<ChamadoDTO>>
}
