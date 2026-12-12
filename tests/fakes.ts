// Implementações em memória das portas: os casos de uso rodam sem banco, sem rede e sem relógio real.

import type {
  CadastroSemConfirmacao,
  CadastroSemConfirmacaoRepository,
  CodigoPorEmailRegistro,
  CodigoPorEmailRepository,
  GeradorDeToken,
  HashDeSenha,
  NovoUsuario,
  SessaoRepository,
  SessaoValida,
  UsuarioRegistro,
  UsuarioRepository,
} from "@/application/ports/acesso"
import type {
  AnuncioAVencer,
  AnuncioRegistro,
  AnuncioRepository,
  AvisosDeVencimentoRepository,
  CancelamentoNoGateway,
  CategoriaRepository,
  ChamadoRegistro,
  ChamadoRepository,
  CobrancaNoGateway,
  Configuracao,
  ConfiguracaoRepository,
  CortesDaLimpeza,
  FotoRegistro,
  FotoRepository,
  FotoStorage,
  GatewayPix,
  GuardaDosVencidosRepository,
  MensagemRepository,
  NovaFoto,
  PagamentoNoGateway,
  PagamentoRegistro,
  PagamentoRepository,
  PlanoRepository,
} from "@/application/ports/caderno"
import type { BancoDeDiasRepository, ReferenciasDoMovimento } from "@/application/ports/banco"
import type { ConviteRegistro, ConviteRepository } from "@/application/ports/convites"
import type { Correio, EnderecosDoSite } from "@/application/ports/correio"
import type { GeradorDeCodigo, Relogio, SegundoPlano } from "@/application/ports/sistema"
import type { AnonimizadorDeVisitante, RegistroDaVisita, VisitaDaPessoa, VisitasQuery, VisitasRepository } from "@/application/ports/visitas"
import type { Dia, LocalDaVisita, VisitasDoDia } from "@/domain/anuncio/visitas"
import type { Situacao } from "@/domain/anuncio/anuncio"
import type { ResultadoDoAnuncio } from "@/domain/anuncio/resultado"
import type { MotivoDoMovimento, SaldoDoBanco, TipoDeDia } from "@/domain/banco/banco-de-dias"
import type { Categoria } from "@/domain/categoria/categoria"
import type { NovaMensagem } from "@/domain/mensagem/mensagem"
import { PLANOS_INICIAIS, type Plano } from "@/domain/plano/plano"
import type { Carta, Destinatario } from "@/domain/shared/carta"
import { type Result, falha, ok } from "@/domain/shared/result"
import { type FinalidadeDoCodigo, emailCanonico } from "@/domain/usuario/codigo-por-email"
import { CatalogoIbge } from "@/infrastructure/localidades/catalogo-ibge"

export class RelogioFixo implements Relogio {
  constructor(public instante = new Date("2026-11-08T12:00:00Z")) {}
  agora() {
    return new Date(this.instante)
  }
  avancarDias(dias: number) {
    this.instante = new Date(this.instante.getTime() + dias * 86_400_000)
  }
}

export class CodigosEmSequencia implements GeradorDeCodigo {
  private n = 0
  codigo(alfabeto: string, tamanho: number) {
    this.n++
    return Array.from({ length: tamanho }, (_, i) => alfabeto[(this.n * (i + 3) + i) % alfabeto.length]).join("")
  }
}

let proximoId = 0
const novoId = () => `id-${++proximoId}`

export class CategoriasEmMemoria implements CategoriaRepository {
  itens: Categoria[] = [
    { id: "cat-veiculos", nome: "Veículos", slug: "veiculos", ordem: 10, ativa: true },
    { id: "cat-antiga", nome: "Antiga", slug: "antiga", ordem: 20, ativa: false },
  ]
  anunciosPorCategoria = new Map<string, number>()
  async listar() {
    return this.itens
  }
  async buscarPorId(id: string) {
    return this.itens.find((c) => c.id === id) ?? null
  }
  async existeSlug(slug: string, excetoId?: string) {
    return this.itens.some((c) => c.slug === slug && c.id !== excetoId)
  }
  async inserir(c: Omit<Categoria, "id">) {
    const id = novoId()
    this.itens.push({ id, ...c })
    return id
  }
  async atualizar(c: Categoria) {
    this.itens = this.itens.map((x) => (x.id === c.id ? c : x))
  }
  async remover(id: string) {
    this.itens = this.itens.filter((c) => c.id !== id)
  }
  async contarAnuncios(id: string) {
    return this.anunciosPorCategoria.get(id) ?? 0
  }
}

export class PlanosEmMemoria implements PlanoRepository {
  itens: Plano[] = PLANOS_INICIAIS.map((p) => ({ ...p }))
  async listar() {
    return this.itens
  }
  async buscar(codigo: string) {
    return this.itens.find((p) => p.codigo === codigo) ?? null
  }
  async salvar(plano: Plano) {
    this.itens = this.itens.map((p) => (p.codigo === plano.codigo ? plano : p))
  }
}

export class AnunciosEmMemoria implements AnuncioRepository {
  itens = new Map<string, AnuncioRegistro>()
  visitas = new Map<string, number>()
  async buscarPorId(id: string) {
    return this.itens.get(id) ?? null
  }
  async existeCodigo(codigo: string) {
    return [...this.itens.values()].some((a) => a.codigo === codigo)
  }
  async inserir(a: Omit<AnuncioRegistro, "id">) {
    const id = novoId()
    this.itens.set(id, { id, ...a })
    return id
  }
  async atualizar(a: AnuncioRegistro) {
    this.itens.set(a.id, a)
  }
  async buscarPorCodigo(codigo: string) {
    return [...this.itens.values()].find((a) => a.codigo === codigo) ?? null
  }
  async somarVisita(codigo: string) {
    this.visitas.set(codigo, (this.visitas.get(codigo) ?? 0) + 1)
  }
  resultados = new Map<string, { resultado: ResultadoDoAnuncio; quando: Date }>()
  async registrarResultado(anuncioId: string, resultado: ResultadoDoAnuncio, quando: Date) {
    this.resultados.set(anuncioId, { resultado, quando })
  }
}

export class PagamentosEmMemoria implements PagamentoRepository {
  itens = new Map<string, PagamentoRegistro>()
  constructor(private readonly anuncios: AnunciosEmMemoria) {}
  async buscarPorId(id: string) {
    return this.itens.get(id) ?? null
  }
  async buscarPorCodigo(codigo: string) {
    return [...this.itens.values()].find((p) => p.codigo === codigo) ?? null
  }
  async pendenteDoAnuncio(anuncioId: string) {
    return [...this.itens.values()].find((p) => p.anuncioId === anuncioId && p.situacao === "PENDENTE") ?? null
  }
  async existeCodigo(codigo: string) {
    return [...this.itens.values()].some((p) => p.codigo === codigo)
  }
  async inserir(p: Omit<PagamentoRegistro, "id">) {
    const id = novoId()
    this.itens.set(id, { id, ...p })
    return id
  }
  async cancelar(id: string) {
    const p = this.itens.get(id)
    if (p && p.situacao === "PENDENTE") p.situacao = "CANCELADO"
  }
  async cancelarPendentesDoAnuncio(anuncioId: string) {
    for (const p of this.itens.values()) if (p.anuncioId === anuncioId && p.situacao === "PENDENTE") p.situacao = "CANCELADO"
  }
  async confirmarEPublicar(p: PagamentoRegistro, a: AnuncioRegistro) {
    if (this.itens.get(p.id)?.situacao !== "PENDENTE") return false
    this.itens.set(p.id, p)
    await this.anuncios.atualizar(a)
    return true
  }
}

/** Gateway de mentira: guarda as cobranças e deixa o teste dizer o que "foi pago". */
export class GatewayFalso implements GatewayPix {
  readonly nome = "MERCADO_PAGO" as const
  cobrancas: Array<{ gatewayId: string; referencia: string; valorCentavos: number }> = []
  pagamentos = new Map<string, PagamentoNoGateway>()
  falhar = false
  async criarCobranca(params: { referencia: string; valorCentavos: number; vencimentoEm: Date }): Promise<CobrancaNoGateway> {
    if (this.falhar) throw new Error("gateway fora do ar")
    const gatewayId = String(1000 + this.cobrancas.length)
    this.cobrancas.push({ gatewayId, referencia: params.referencia, valorCentavos: params.valorCentavos })
    this.pagamentos.set(gatewayId, { gatewayId, situacao: "PENDENTE", valorCentavos: params.valorCentavos, referencia: params.referencia })
    return { gatewayId, copiaECola: `00020126-pix-${params.referencia}`, vencimentoEm: params.vencimentoEm }
  }
  async consultar(gatewayId: string) {
    const p = this.pagamentos.get(gatewayId)
    if (!p) throw new Error("não encontrado")
    return p
  }
  pagar(gatewayId: string, valorCentavos?: number) {
    const p = this.pagamentos.get(gatewayId)!
    this.pagamentos.set(gatewayId, { ...p, situacao: "APROVADO", valorCentavos: valorCentavos ?? p.valorCentavos })
  }
  canceladas: string[] = []
  falharAoCancelar = false
  async cancelar(gatewayId: string): Promise<CancelamentoNoGateway> {
    if (this.falharAoCancelar) return "FALHOU"
    const p = this.pagamentos.get(gatewayId)
    if (!p) return "CANCELADA"
    if (p.situacao === "APROVADO") return "JA_PAGA"
    this.pagamentos.set(gatewayId, { ...p, situacao: "RECUSADO" })
    this.canceladas.push(gatewayId)
    return "CANCELADA"
  }
}

export class ConfiguracaoEmMemoria implements ConfiguracaoRepository {
  cfg: Configuracao = { pixChave: "", pixNome: "", pixCidade: "" }
  async obter() {
    return this.cfg
  }
  async salvar(cfg: Configuracao) {
    this.cfg = cfg
  }
  presente = true
  async presenteLigado() {
    return this.presente
  }
  async ligarPresente(ligado: boolean) {
    this.presente = ligado
  }
  convites = true
  async convitesLigados() {
    return this.convites
  }
  async ligarConvites(ligado: boolean) {
    this.convites = ligado
  }
}

// ── Convites (feature 015) ──

export class ConvitesEmMemoria implements ConviteRepository {
  itens: ConviteRegistro[] = []
  async inserir(c: Omit<ConviteRegistro, "id">) {
    const id = novoId()
    this.itens.push({ id, ...c })
    return id
  }
  async doConvidante(convidanteId: string) {
    return this.itens.filter((c) => c.convidanteId === convidanteId)
  }
  async porCodigoHash(codigoHash: string) {
    return this.itens.find((c) => c.codigoHash === codigoHash) ?? null
  }
  async aceitar(id: string, usuarioId: string, quando: Date) {
    const c = this.itens.find((x) => x.id === id)
    if (!c || c.aceitoPorId || c.canceladoEm) return false
    c.aceitoPorId = usuarioId
    c.aceitoEm = quando
    return true
  }
  async aceitoPor(usuarioId: string) {
    return this.itens.find((c) => c.aceitoPorId === usuarioId) ?? null
  }
  async premiar(id: string, quando: Date) {
    const c = this.itens.find((x) => x.id === id)
    if (!c || c.premiadoEm) return false
    c.premiadoEm = quando
    return true
  }
  async cancelar(id: string, convidanteId: string, quando: Date) {
    const c = this.itens.find((x) => x.id === id && x.convidanteId === convidanteId)
    if (!c || c.aceitoPorId || c.canceladoEm) return false
    c.canceladoEm = quando
    return true
  }
}

// ── Banco de dias (feature 017) ──

export class BancoDeDiasEmMemoria implements BancoDeDiasRepository {
  saldos = new Map<string, SaldoDoBanco>()
  presenteEm = new Map<string, Date>()
  extrato: Array<{ usuarioId: string; tipo: TipoDeDia; dias: number; motivo: MotivoDoMovimento; anuncioId: string | null }> = []
  async saldo(usuarioId: string) {
    return { ...(this.saldos.get(usuarioId) ?? { SIMPLES: 0, FOTOS: 0 }) }
  }
  async creditar(usuarioId: string, tipo: TipoDeDia, dias: number, motivo: MotivoDoMovimento, ref: ReferenciasDoMovimento = {}) {
    const saldo = await this.saldo(usuarioId)
    saldo[tipo] += dias
    this.saldos.set(usuarioId, saldo)
    this.extrato.push({ usuarioId, tipo, dias, motivo, anuncioId: ref.anuncioId ?? null })
  }
  async debitar(usuarioId: string, tipo: TipoDeDia, dias: number, ref: ReferenciasDoMovimento = {}) {
    const saldo = await this.saldo(usuarioId)
    if (saldo[tipo] < dias) return false
    saldo[tipo] -= dias
    this.saldos.set(usuarioId, saldo)
    this.extrato.push({ usuarioId, tipo, dias: -dias, motivo: "USO", anuncioId: ref.anuncioId ?? null })
    return true
  }
  async darPresente(usuarioId: string, presente: SaldoDoBanco, quando: Date) {
    if (this.presenteEm.has(usuarioId)) return false
    this.presenteEm.set(usuarioId, quando)
    for (const tipo of ["SIMPLES", "FOTOS"] as const) if (presente[tipo] > 0) await this.creditar(usuarioId, tipo, presente[tipo], "BOAS_VINDAS")
    return true
  }
}

export class MensagensEmMemoria implements MensagemRepository {
  itens: Array<NovaMensagem & { anuncioId: string; criadoEm: Date; lida: boolean }> = []
  constructor(private readonly relogio: Relogio) {}
  async inserir(anuncioId: string, m: NovaMensagem) {
    this.itens.push({ ...m, anuncioId, criadoEm: this.relogio.agora(), lida: false })
  }
  async contarDoContatoDesde(anuncioId: string, contato: string, desde: Date) {
    return this.itens.filter((m) => m.anuncioId === anuncioId && m.contato === contato && m.criadoEm >= desde).length
  }
  async contarDoAnuncioDesde(anuncioId: string, desde: Date) {
    return this.itens.filter((m) => m.anuncioId === anuncioId && m.criadoEm >= desde).length
  }
  async marcarComoLidas(anuncioId: string) {
    for (const m of this.itens) if (m.anuncioId === anuncioId) m.lida = true
  }
}

/** Correio de mentira: guarda as cartas "enviadas" e deixa o teste desligar o servidor ou derrubá-lo. */
export class CorreioFalso implements Correio {
  ligado = true
  falhar = false
  enviadas: Array<{ para: Destinatario; carta: Carta }> = []
  async enviar(para: Destinatario, carta: Carta): Promise<Result<{ id: string }>> {
    if (this.falhar) return falha("ENVIO_FALHOU", "servidor de e-mail fora do ar")
    this.enviadas.push({ para, carta })
    return ok({ id: `email-${this.enviadas.length}` })
  }
  async conferir(): Promise<Result<true>> {
    return this.falhar ? falha("CONEXAO_FALHOU", "servidor de e-mail fora do ar") : ok(true)
  }
}

/** Segundo plano de teste: guarda as tarefas e só roda quando o teste manda, como o "depois da resposta". */
export class SegundoPlanoManual implements SegundoPlano {
  private fila: Array<() => Promise<unknown>> = []
  get pendentes() {
    return this.fila.length
  }
  executar(tarefa: () => Promise<unknown>) {
    this.fila.push(tarefa)
  }
  /** Roda o que ficou para depois. Erro de tarefa não volta para quem chamou, como em produção. */
  async concluir() {
    const tarefas = this.fila
    this.fila = []
    for (const tarefa of tarefas) await tarefa().catch(() => undefined)
  }
}

export const enderecosDeTeste: EnderecosDoSite = {
  mensagensDoAnuncio: (anuncioId) => `https://classificados.teste/minha-conta/anuncios/${anuncioId}#titulo-mensagens`,
  mensagensNoPainel: (anuncioId) => `https://classificados.teste/painel/anuncios/${anuncioId}#titulo-mensagens`,
  anuncioEmMinhaConta: (anuncioId) => `https://classificados.teste/minha-conta/anuncios/${anuncioId}`,
  paginaDoAnuncio: (codigo) => `https://classificados.teste/anuncio/${codigo}`,
  contato: () => "https://classificados.teste/como-funciona#contato",
  resultadoDoAnuncio: (anuncioId) => `https://classificados.teste/minha-conta/anuncios/${anuncioId}#fechou-negocio`,
  convite: (codigo) => `https://classificados.teste/convite/${codigo}`,
  continuarCadastro: (codigo, escolha) => `https://classificados.teste/continuar-cadastro/${codigo}?escolha=${escolha}`,
  novoAnuncio: () => "https://classificados.teste/minha-conta/anuncios/novo",
}

/** Feature 012: anúncios com dono e a marca do aviso de vencimento (`avisadoPara`). */
export class AvisosDeVencimentoEmMemoria implements AvisosDeVencimentoRepository {
  itens: Array<AnuncioAVencer & { noAr: boolean; avisadoPara: Date | null }> = []
  /** Simula outra rodada que marcou o anúncio entre a busca e a marca. */
  outraRodadaMarcou = new Set<string>()

  adicionar(anuncio: Partial<AnuncioAVencer> & Pick<AnuncioAVencer, "id" | "expiraEm">, extra: { noAr?: boolean; avisadoPara?: Date | null } = {}) {
    this.itens.push({
      codigo: anuncio.id.toUpperCase().padEnd(6, "X").slice(0, 6),
      titulo: "Vendo Gol 2010",
      visualizacoes: 0,
      dono: { nome: "Álvaro Federal", email: "dono@exemplo.com.br", ativo: true },
      ...anuncio,
      noAr: extra.noAr ?? true,
      avisadoPara: extra.avisadoPara ?? null,
    })
  }

  async aVencer(agora: Date, ate: Date, limite: number) {
    return this.itens
      .filter((a) => a.noAr && a.expiraEm > agora && a.expiraEm <= ate && a.avisadoPara?.getTime() !== a.expiraEm.getTime())
      .sort((a, b) => a.expiraEm.getTime() - b.expiraEm.getTime())
      .slice(0, limite)
      .map(({ noAr: _noAr, avisadoPara: _avisadoPara, ...anuncio }) => anuncio)
  }

  async marcarAvisado(anuncioId: string, expiraEm: Date) {
    const anuncio = this.itens.find((a) => a.id === anuncioId)
    if (!anuncio || anuncio.expiraEm.getTime() !== expiraEm.getTime()) return false
    if (this.outraRodadaMarcou.has(anuncioId)) anuncio.avisadoPara = expiraEm
    if (anuncio.avisadoPara?.getTime() === expiraEm.getTime()) return false
    anuncio.avisadoPara = expiraEm
    return true
  }

  async desmarcar(anuncioId: string, expiraEm: Date) {
    const anuncio = this.itens.find((a) => a.id === anuncioId)
    if (anuncio?.avisadoPara?.getTime() === expiraEm.getTime()) anuncio.avisadoPara = null
  }
}

/** Feature 018: anúncios com fim de prazo, criação, fotos, mensagens e visitas, para a rodada dos vencidos (ADR-24). */
export interface AnuncioNaGuardaDeTeste {
  id: string
  codigo: string
  titulo: string
  situacao: Situacao
  expiraEm: Date | null
  criadoEm: Date
  apagadoEm: Date | null
  avisadoPara: Date | null
  dono: { nome: string; email: string; ativo: boolean }
}

export class GuardaEmMemoria implements GuardaDosVencidosRepository {
  anuncios: AnuncioNaGuardaDeTeste[] = []
  mensagens: Array<{ anuncioId: string }> = []
  fotos: Array<{ anuncioId: string; publicId: string }> = []
  visitas: Array<{ anuncioId: string }> = []
  /** Simula a renovação entre a busca e a gravação: o anúncio ganha um fim novo antes de `apagar`. */
  renovarAntesDeApagar = new Map<string, Date>()
  /** Simula outra rodada que marcou o aviso entre a busca e a marca. */
  outraRodadaMarcou = new Set<string>()

  adicionar(a: Partial<AnuncioNaGuardaDeTeste> & Pick<AnuncioNaGuardaDeTeste, "id">, extra: { mensagens?: number; fotos?: number; visitas?: number } = {}) {
    const anuncio: AnuncioNaGuardaDeTeste = {
      codigo: a.id.toUpperCase().padEnd(6, "X").slice(0, 6),
      titulo: "Vendo Gol 2010",
      situacao: "PUBLICADO",
      expiraEm: null,
      criadoEm: new Date("2026-01-01T12:00:00Z"),
      apagadoEm: null,
      avisadoPara: null,
      dono: { nome: "Álvaro Federal", email: "dono@exemplo.com.br", ativo: true },
      ...a,
    }
    this.anuncios.push(anuncio)
    for (let i = 0; i < (extra.mensagens ?? 0); i++) this.mensagens.push({ anuncioId: a.id })
    for (let i = 0; i < (extra.fotos ?? 0); i++) this.fotos.push({ anuncioId: a.id, publicId: `teste/anuncios/${a.id}/foto-${i + 1}` })
    for (let i = 0; i < (extra.visitas ?? 0); i++) this.visitas.push({ anuncioId: a.id })
    return anuncio
  }

  buscar(id: string) {
    return this.anuncios.find((a) => a.id === id)!
  }

  private comPrazo(a: AnuncioNaGuardaDeTeste): a is AnuncioNaGuardaDeTeste & { expiraEm: Date } {
    return (a.situacao === "PUBLICADO" || a.situacao === "DESATIVADO") && a.expiraEm !== null
  }

  private dentroDosCortes(a: AnuncioNaGuardaDeTeste, cortes: CortesDaLimpeza) {
    if (this.comPrazo(a)) return a.expiraEm <= cortes.vencidosAte
    return a.situacao === "AGUARDANDO_PAGAMENTO" && a.criadoEm <= cortes.criadosAte
  }

  async apagarMensagensDeVencidos(vencidosAte: Date) {
    const vencidos = new Set(this.anuncios.filter((a) => this.comPrazo(a) && a.expiraEm <= vencidosAte).map((a) => a.id))
    const antes = this.mensagens.length
    this.mensagens = this.mensagens.filter((m) => !vencidos.has(m.anuncioId))
    return antes - this.mensagens.length
  }

  async aApagar(cortes: CortesDaLimpeza, limite: number) {
    return this.anuncios
      .filter((a) => this.dentroDosCortes(a, cortes))
      .slice(0, limite)
      .map((a) => ({ id: a.id, codigo: a.codigo }))
  }

  async apagar(anuncioId: string, cortes: CortesDaLimpeza, quando: Date) {
    const anuncio = this.buscar(anuncioId)
    const renovado = this.renovarAntesDeApagar.get(anuncioId)
    if (renovado) anuncio.expiraEm = renovado
    if (!this.dentroDosCortes(anuncio, cortes)) return null
    Object.assign(anuncio, { situacao: "APAGADO", apagadoEm: quando, titulo: "" })
    const publicIds = this.fotos.filter((f) => f.anuncioId === anuncioId).map((f) => f.publicId)
    this.fotos = this.fotos.filter((f) => f.anuncioId !== anuncioId)
    this.mensagens = this.mensagens.filter((m) => m.anuncioId !== anuncioId)
    this.visitas = this.visitas.filter((v) => v.anuncioId !== anuncioId)
    return { publicIds }
  }

  async aAvisar(params: { vencidosAte: Date; avisarAte: Date }, limite: number) {
    return this.anuncios
      .filter((a): a is AnuncioNaGuardaDeTeste & { expiraEm: Date } => this.comPrazo(a))
      .filter((a) => a.expiraEm > params.vencidosAte && a.expiraEm <= params.avisarAte)
      .filter((a) => a.avisadoPara === null || a.avisadoPara < params.vencidosAte)
      .sort((a, b) => a.expiraEm.getTime() - b.expiraEm.getTime())
      .slice(0, limite)
      .map((a) => ({ id: a.id, codigo: a.codigo, titulo: a.titulo, expiraEm: a.expiraEm, dono: a.dono }))
  }

  async marcarAvisado(anuncioId: string, expiraEm: Date) {
    const anuncio = this.buscar(anuncioId)
    if (!this.comPrazo(anuncio) || anuncio.expiraEm.getTime() !== expiraEm.getTime()) return false
    if (this.outraRodadaMarcou.has(anuncioId)) anuncio.avisadoPara = expiraEm
    if (anuncio.avisadoPara?.getTime() === expiraEm.getTime()) return false
    anuncio.avisadoPara = expiraEm
    return true
  }

  async desmarcar(anuncioId: string, expiraEm: Date) {
    const anuncio = this.buscar(anuncioId)
    if (anuncio.avisadoPara?.getTime() === expiraEm.getTime()) anuncio.avisadoPara = null
  }
}

export class FotosEmMemoria implements FotoRepository {
  itens: FotoRegistro[] = []
  async listar(anuncioId: string) {
    return this.itens.filter((f) => f.anuncioId === anuncioId)
  }
  async adicionar(anuncioId: string, fotos: NovaFoto[]) {
    for (const f of fotos) this.itens.push({ id: novoId(), anuncioId, url: f.url, publicId: f.publicId, ordem: this.itens.length })
  }
  async reordenar() {}
  async remover(fotoId: string) {
    this.itens = this.itens.filter((f) => f.id !== fotoId)
  }
}

export const storageFalso: FotoStorage = {
  pastaDoAnuncio: (id) => `teste/anuncios/${id}`,
  assinarUploads: (_pasta, quantidade) => Array.from({ length: quantidade }, () => ({ url: "https://api.cloudinary.com/upload", campos: {} })),
  pertenceAPasta: (foto, pasta) => foto.publicId.startsWith(`${pasta}/`),
  remover: async () => undefined,
}

export class ChamadosEmMemoria implements ChamadoRepository {
  itens: ChamadoRegistro[] = []
  async inserir(c: Omit<ChamadoRegistro, "id">) {
    const id = novoId()
    this.itens.push({ id, ...c })
    return id
  }
  async existeProtocolo(protocolo: string) {
    return this.itens.some((c) => c.protocolo === protocolo)
  }
  async contarDoEmailDesde(email: string, desde: Date) {
    return this.itens.filter((c) => c.email === email && c.criadoEm >= desde).length
  }
  async buscarPorId(id: string) {
    return this.itens.find((c) => c.id === id) ?? null
  }
  async atualizar(c: ChamadoRegistro) {
    this.itens = this.itens.map((x) => (x.id === c.id ? c : x))
  }
}

export class UsuariosEmMemoria implements UsuarioRepository {
  itens = new Map<string, UsuarioRegistro>()
  async buscarPorId(id: string) {
    return this.itens.get(id) ?? null
  }
  async buscarPorEmail(email: string) {
    return [...this.itens.values()].find((u) => u.email === email) ?? null
  }
  /** Como o repositório Prisma: o e-mail exato ou o mesmo e-mail canônico (RN-155). */
  async existeEmail(email: string, exceto?: string) {
    return [...this.itens.values()].some((u) => (u.email === email || emailCanonico(u.email) === emailCanonico(email)) && u.id !== exceto)
  }
  async existeCpf(cpf: string) {
    return [...this.itens.values()].some((u) => u.cpf === cpf)
  }
  /** RN-176: o teste muda `agora` para simular o passar das horas. */
  agora = new Date("2026-11-08T12:00:00Z")
  cadastros: Array<{ ip: string; criadoEm: Date }> = []
  async inserir(u: NovoUsuario, ip: string | null = null) {
    const id = novoId()
    this.itens.set(id, { id, ...u })
    if (ip) this.cadastros.push({ ip, criadoEm: this.agora })
    return id
  }
  async contarCadastrosDesde(ip: string, desde: Date) {
    return this.cadastros.filter((c) => c.ip === ip && c.criadoEm >= desde).length
  }
  async atualizar(u: UsuarioRegistro) {
    this.itens.set(u.id, u)
  }
  async registrarAcesso() {}
  /** Feature 024: quando cada conta foi criada; o teste pode mudar. Sem registro, vale `agora`. */
  criadosEm = new Map<string, Date>()
}

/** Feature 024 (ADR-25): o contato de continuar ou desistir, guardado junto da conta, como no banco. */
export class CadastrosSemConfirmacaoEmMemoria implements CadastroSemConfirmacaoRepository {
  contatos = new Map<string, { hash: string; enviadoEm: Date }>()
  /** Contas com anúncio ou pagamento: a RN-243 não deixa apagar. */
  comAnuncioOuPagamento = new Set<string>()
  constructor(private readonly usuarios: UsuariosEmMemoria) {}

  private paraCadastro(u: UsuarioRegistro): CadastroSemConfirmacao {
    return {
      id: u.id,
      nome: u.nome,
      email: u.email,
      perfil: u.perfil,
      criadoEm: this.usuarios.criadosEm.get(u.id) ?? this.usuarios.agora,
      emailConfirmado: u.emailConfirmadoEm !== null,
      contatoEnviadoEm: this.contatos.get(u.id)?.enviadoEm ?? null,
    }
  }
  private semConfirmacao(): CadastroSemConfirmacao[] {
    return [...this.usuarios.itens.values()].filter((u) => u.perfil === "ANUNCIANTE" && !u.emailConfirmadoEm).map((u) => this.paraCadastro(u))
  }
  async buscarPorId(id: string) {
    const u = this.usuarios.itens.get(id)
    return u ? this.paraCadastro(u) : null
  }
  async buscarPeloHash(hash: string) {
    const id = [...this.contatos].find(([, c]) => c.hash === hash)?.[0]
    return id ? this.buscarPorId(id) : null
  }
  async listar(limite: number) {
    return this.semConfirmacao()
      .sort((a, b) => b.criadoEm.getTime() - a.criadoEm.getTime())
      .slice(0, limite)
  }
  async contarEsperandoContato(criadasAte: Date) {
    return this.semConfirmacao().filter((c) => !c.contatoEnviadoEm && c.criadoEm <= criadasAte).length
  }
  async registrarContato(id: string, hash: string, quando: Date) {
    this.contatos.set(id, { hash, enviadoEm: quando })
  }
  async limparContato(id: string) {
    this.contatos.delete(id)
  }
  async semRespostaDesde(mandadoAte: Date) {
    return this.semConfirmacao()
      .filter((c) => c.contatoEnviadoEm && c.contatoEnviadoEm <= mandadoAte)
      .map((c) => c.id)
  }
  async apagar(id: string) {
    const u = this.usuarios.itens.get(id)
    if (!u || u.perfil !== "ANUNCIANTE" || u.emailConfirmadoEm || this.comAnuncioOuPagamento.has(id)) return false
    this.usuarios.itens.delete(id)
    this.contatos.delete(id)
    return true
  }
}

export class SessoesEmMemoria implements SessaoRepository {
  itens: Array<{ id: string; usuarioId: string; tokenHash: string; expiraEm: Date }> = []
  async criar(p: { usuarioId: string; tokenHash: string; expiraEm: Date }) {
    this.itens.push({ id: novoId(), ...p })
  }
  async buscarValida(): Promise<SessaoValida | null> {
    return null
  }
  async renovar() {}
  async remover(tokenHash: string) {
    this.itens = this.itens.filter((s) => s.tokenHash !== tokenHash)
  }
  async removerTodasDoUsuario(usuarioId: string, exceto?: string) {
    this.itens = this.itens.filter((s) => s.usuarioId !== usuarioId || s.tokenHash === exceto)
  }
}

// ── Código por e-mail (feature 016) ──

export class CodigosPorEmailEmMemoria implements CodigoPorEmailRepository {
  itens: CodigoPorEmailRegistro[] = []
  async inserir(c: Omit<CodigoPorEmailRegistro, "id">) {
    const id = novoId()
    this.itens.push({ id, ...c })
    return id
  }
  async emAberto(usuarioId: string, finalidade: FinalidadeDoCodigo) {
    const abertos = this.itens.filter((c) => c.usuarioId === usuarioId && c.finalidade === finalidade && !c.encerradoEm)
    return abertos.sort((a, b) => b.criadoEm.getTime() - a.criadoEm.getTime())[0] ?? null
  }
  async criadosDesde(usuarioId: string, finalidade: FinalidadeDoCodigo, desde: Date) {
    return this.itens.filter((c) => c.usuarioId === usuarioId && c.finalidade === finalidade && c.criadoEm >= desde).map((c) => c.criadoEm)
  }
  async encerrarEmAberto(usuarioId: string, finalidade: FinalidadeDoCodigo, quando: Date) {
    for (const c of this.itens) if (c.usuarioId === usuarioId && c.finalidade === finalidade && !c.encerradoEm) c.encerradoEm = quando
  }
  async somarTentativa(id: string) {
    const c = this.itens.find((x) => x.id === id)!
    c.tentativas++
    return c.tentativas
  }
  async encerrar(id: string, quando: Date) {
    const c = this.itens.find((x) => x.id === id)
    if (!c || c.encerradoEm) return false
    c.encerradoEm = quando
    return true
  }
}

/** Gerador de código que devolve o que o teste mandar: o teste sabe qual código "chegou" no e-mail. */
export class CodigosDoTeste implements GeradorDeCodigo {
  constructor(public proximos: string[] = []) {}
  codigo(alfabeto: string, tamanho: number) {
    return this.proximos.shift() ?? alfabeto[1].repeat(tamanho)
  }
}

export const hashFalso: HashDeSenha = {
  gerar: async (s) => `hash:${s}`,
  comparar: async (s, h) => h === `hash:${s}`,
}

export const tokensFalsos: GeradorDeToken = {
  novoToken: () => `token-${novoId()}`,
  hash: (t) => `h(${t})`,
}

export const localidades = new CatalogoIbge()

/** Monta o caderno inteiro em memória. Com `gateway`, o Pix é automático. */
export function caderno({ comGateway = false } = {}) {
  const relogio = new RelogioFixo()
  const codigos = new CodigosEmSequencia()
  const categorias = new CategoriasEmMemoria()
  const planos = new PlanosEmMemoria()
  const anuncios = new AnunciosEmMemoria()
  const pagamentos = new PagamentosEmMemoria(anuncios)
  const configuracao = new ConfiguracaoEmMemoria()
  const mensagens = new MensagensEmMemoria(relogio)
  const fotos = new FotosEmMemoria()
  const gateway = comGateway ? new GatewayFalso() : null
  const usuarios = new UsuariosEmMemoria()
  const correio = new CorreioFalso()
  const segundoPlano = new SegundoPlanoManual()
  return {
    relogio,
    codigos,
    categorias,
    planos,
    anuncios,
    pagamentos,
    configuracao,
    mensagens,
    fotos,
    gateway,
    usuarios,
    correio,
    segundoPlano,
    depsDePagamento: { pagamentos, planos, codigos, relogio, gateway },
  }
}

// ── Visitas (feature 013) ──

/** Guarda a chave crua para os testes poderem conferir o que entrou; a de verdade é um HMAC (RN-131). */
export class AnonimizadorFalso implements AnonimizadorDeVisitante {
  constructor(public ligado = true) {}
  chave(anuncioId: string, ipNormalizado: string, navegador: string) {
    return this.ligado ? `${anuncioId}|${ipNormalizado}|${navegador}` : null
  }
}

/** Uma linha por anúncio, dia e pessoa, como a tabela visitas_anuncio. */
export class VisitasEmMemoria implements VisitasRepository, VisitasQuery {
  linhas: Array<VisitaDaPessoa & { vezes: number }> = []

  async registrar(visita: VisitaDaPessoa, limitePorDia: number): Promise<RegistroDaVisita> {
    const linha = this.linhas.find((l) => l.anuncioId === visita.anuncioId && l.dia === visita.dia && l.chave === visita.chave)
    if (!linha) {
      this.linhas.push({ ...visita, vezes: 1 })
      return "NOVA"
    }
    if (linha.vezes >= limitePorDia) return "NO_LIMITE"
    linha.vezes++
    return "REPETIDA"
  }

  async porDia(anuncioIds: string[], desde: Dia) {
    const resultado = new Map<string, VisitasDoDia[]>()
    for (const l of this.linhas.filter((l) => anuncioIds.includes(l.anuncioId) && l.dia >= desde)) {
      const dias = resultado.get(l.anuncioId) ?? []
      const dia = dias.find((d) => d.dia === l.dia)
      if (dia) {
        dia.visitas += l.vezes
        dia.pessoas++
      } else dias.push({ dia: l.dia, visitas: l.vezes, pessoas: 1 })
      resultado.set(l.anuncioId, dias)
    }
    return resultado
  }

  async pessoas(anuncioIds: string[]) {
    const resultado = new Map<string, number>()
    for (const id of anuncioIds) {
      const chaves = new Set(this.linhas.filter((l) => l.anuncioId === id).map((l) => l.chave))
      if (chaves.size > 0) resultado.set(id, chaves.size)
    }
    return resultado
  }

  async cidades(anuncioId: string) {
    const porLocal = new Map<string, LocalDaVisita & { chaves: Set<string> }>()
    for (const l of this.linhas.filter((l) => l.anuncioId === anuncioId)) {
      const nome = [l.local.cidade, l.local.uf, l.local.pais].join("|")
      const item = porLocal.get(nome) ?? { ...l.local, chaves: new Set<string>() }
      item.chaves.add(l.chave)
      porLocal.set(nome, item)
    }
    return [...porLocal.values()].map(({ chaves, ...local }) => ({ ...local, pessoas: chaves.size }))
  }
}
