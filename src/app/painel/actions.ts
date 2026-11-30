"use server"

// APRESENTAÇÃO — ações do administrador (RF-30 a RF-35, RF-51, RF-63, RF-84, RF-93, RF-103; feature 025: RF-260, RF-264).

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import type { NovaFoto } from "@/application/ports/caderno"
import { ALINHAMENTOS, ESTILOS_DE_TITULO, MOLDURAS } from "@/domain/anuncio/anuncio"
import type { Precos } from "@/domain/plano/plano"
import { container } from "@/infrastructure/container"
import { formatarDia } from "@/lib/formatadores"
import { type EstadoFormulario, checkbox, codigoIbge, deResultado, inteiro, lerFormulario, reais, reaisOpcional, texto, umDe } from "@/lib/formularios"
import { NAO_AUTORIZADO, autorizar } from "@/lib/sessao"

export async function confirmarPagamentoAction(pagamentoId: string): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  try {
    const resultado = await container().confirmarPagamento.executar({ pagamentoId, adminId: admin.id })
    if (resultado.ok) revalidatePath("/painel", "layout")
    return deResultado(resultado, "Pagamento confirmado. O anúncio está no caderno.")
  } catch {
    return { ok: false, mensagem: "Este pagamento já foi processado." }
  }
}

export async function removerAnuncioAdminAction(anuncioId: string): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const resultado = await container().removerAnuncio.executar({ usuarioId: admin.id, perfil: "ADMIN" }, anuncioId)
  if (resultado.ok) revalidatePath("/painel", "layout")
  return deResultado(resultado, "Anúncio removido do caderno.")
}

/** Feature 014 (RF-141): o admin desativa e ativa como o dono. */
export async function desativarAnuncioAdminAction(anuncioId: string): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const resultado = await container().ativarOuDesativar.desativar({ usuarioId: admin.id, perfil: "ADMIN" }, anuncioId)
  if (resultado.ok) revalidatePath("/painel", "layout")
  return deResultado(resultado, "Anúncio desativado. Ele saiu do caderno.")
}

export async function ativarAnuncioAdminAction(anuncioId: string): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const resultado = await container().ativarOuDesativar.ativar({ usuarioId: admin.id, perfil: "ADMIN" }, anuncioId)
  if (resultado.ok) revalidatePath("/painel", "layout")
  return deResultado(resultado, "Anúncio ativado. Ele voltou ao caderno.")
}

export async function restaurarAnuncioAction(anuncioId: string): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const resultado = await container().restaurarAnuncio.executar({ usuarioId: admin.id, perfil: "ADMIN" }, anuncioId)
  if (resultado.ok) revalidatePath("/painel", "layout")
  return deResultado(resultado, "Anúncio restaurado.")
}

const schemaCategoria = z.object({
  nome: texto,
  ordem: inteiro("Ordem entre 0 e 999."),
  ativa: checkbox,
})

export async function criarCategoriaAction(formData: FormData): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const lido = lerFormulario(schemaCategoria, formData)
  if (!lido.ok) return lido.estado
  const resultado = await container().criarCategoria.executar(lido.dados)
  if (resultado.ok) revalidatePath("/painel/categorias")
  return deResultado(resultado, "Categoria criada.")
}

export async function atualizarCategoriaAction(id: string, formData: FormData): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const lido = lerFormulario(schemaCategoria, formData)
  if (!lido.ok) return lido.estado
  const resultado = await container().atualizarCategoria.executar(id, lido.dados)
  if (resultado.ok) revalidatePath("/painel/categorias")
  return deResultado(resultado, "Categoria salva.")
}

export async function removerCategoriaAction(id: string): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const resultado = await container().removerCategoria.executar(id)
  if (resultado.ok) revalidatePath("/painel/categorias")
  return deResultado(resultado, "Categoria excluída.")
}

const schemaConfiguracao = z.object({ pixChave: texto, pixNome: texto, pixCidade: texto })

export async function salvarConfiguracaoAction(formData: FormData): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const lido = lerFormulario(schemaConfiguracao, formData)
  if (!lido.ok) return lido.estado
  const resultado = await container().atualizarConfiguracao.executar(lido.dados)
  return deResultado(resultado, "Configuração salva.")
}

// ── Planos (feature 003: RF-51) ──

const VALOR_INVALIDO = "Valor inválido. Ex.: 9,50"
const schemaPlano = z.object({
  nome: texto,
  descricao: texto,
  maxFotos: inteiro("Entre 0 e 6 fotos."),
  // Feature 009: um campo por período; em branco = período fora de venda. 10 e 20 dias saíram em 2026-11-15 (RN-180).
  preco7: reaisOpcional(VALOR_INVALIDO),
  preco15: reaisOpcional(VALOR_INVALIDO),
  preco30: reaisOpcional(VALOR_INVALIDO),
  ativo: checkbox,
})

export async function salvarPlanoAction(codigo: string, formData: FormData): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const lido = lerFormulario(schemaPlano, formData)
  if (!lido.ok) return lido.estado
  const { preco7, preco15, preco30, ...resto } = lido.dados
  const precos: Precos = {}
  for (const [dias, valor] of [[7, preco7], [15, preco15], [30, preco30]] as const) {
    if (valor !== null) precos[dias] = valor
  }
  const resultado = await container().atualizarPlano.executar(codigo, { ...resto, precos })
  if (resultado.ok) revalidatePath("/", "layout")
  return deResultado(resultado, "Plano salvo. Vale para as próximas cobranças.")
}

// ── Chamados (feature 004: RF-63) ──

export async function atualizarChamadoAction(id: string, resolvido: boolean, formData: FormData): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const nota = formData.get("notaInterna")
  const resultado = await container().atualizarChamado.executar(id, { resolvido, notaInterna: typeof nota === "string" ? nota : null })
  if (resultado.ok) revalidatePath("/painel", "layout")
  return deResultado(resultado, resolvido ? "Chamado resolvido." : "Chamado reaberto.")
}

// ── Anúncio pelo admin (feature 007: RF-84, RF-93) ──

const schemaCortesia = z.object({ planoCodigo: texto, dias: inteiro("Informe os dias.") })
// Feature 025 (RF-264): com "Sem prazo" marcado, os dias não contam.
const schemaCortesiaSemPrazo = z.object({ planoCodigo: texto, semPrazo: checkbox })

export async function publicarCortesiaAction(anuncioId: string, formData: FormData): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const semPrazo = formData.get("semPrazo") === "on"
  const lido = semPrazo ? lerFormulario(schemaCortesiaSemPrazo, formData) : lerFormulario(schemaCortesia, formData)
  if (!lido.ok) return lido.estado
  const dias = "dias" in lido.dados ? lido.dados.dias : 0
  const resultado = await container().publicarCortesia.executar({ adminId: admin.id, anuncioId, planoCodigo: lido.dados.planoCodigo, dias, semPrazo })
  if (resultado.ok) revalidatePath("/", "layout")
  return deResultado(resultado, semPrazo ? "Anúncio no caderno, sem prazo." : "Anúncio publicado como cortesia.")
}

// ── Anúncio do administrador (feature 025: RF-260, RF-261) ──

export async function criarAnuncioDoAdminAction(formData: FormData): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  // O mesmo conteúdo do editor do Painel, mais o plano.
  const lido = lerFormulario(schemaAnuncio.extend({ planoCodigo: texto }), formData)
  if (!lido.ok) return lido.estado
  const d = lido.dados
  const resultado = await container().criarAnuncioDoAdministrador.executar(admin.id, {
    categoriaId: d.categoriaId,
    uf: d.uf,
    cidadeCodigo: d.cidadeCodigo,
    titulo: d.titulo,
    texto: d.texto,
    precoCentavos: d.preco,
    estilo: { moldura: d.moldura, estiloTitulo: d.estiloTitulo, alinhamento: d.alinhamento, estrelas: d.estrelas },
    planoCodigo: d.planoCodigo,
  })
  if (!resultado.ok) return deResultado(resultado)
  revalidatePath("/", "layout")
  redirect(`/painel/anuncios/${resultado.valor.anuncioId}?${resultado.valor.publicado ? "novo=1" : "naoPublicado=1"}`)
}

const schemaAnuncio = z.object({
  categoriaId: texto,
  uf: texto,
  cidadeCodigo: codigoIbge,
  titulo: texto,
  texto: texto,
  preco: reaisOpcional(),
  moldura: umDe(MOLDURAS, "Escolha a moldura."),
  estiloTitulo: umDe(ESTILOS_DE_TITULO, "Escolha o estilo do título."),
  alinhamento: umDe(ALINHAMENTOS, "Escolha o alinhamento."),
  estrelas: checkbox,
})

export async function editarAnuncioAdminAction(anuncioId: string, formData: FormData): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const lido = lerFormulario(schemaAnuncio, formData)
  if (!lido.ok) return lido.estado
  const d = lido.dados
  const resultado = await container().editarAnuncio.executar({ usuarioId: admin.id, perfil: "ADMIN" }, anuncioId, {
    categoriaId: d.categoriaId,
    uf: d.uf,
    cidadeCodigo: d.cidadeCodigo,
    titulo: d.titulo,
    texto: d.texto,
    precoCentavos: d.preco,
    estilo: { moldura: d.moldura, estiloTitulo: d.estiloTitulo, alinhamento: d.alinhamento, estrelas: d.estrelas },
  })
  if (resultado.ok) revalidatePath("/", "layout")
  return deResultado(resultado, "Anúncio salvo.")
}

const ADMIN = (id: string) => ({ usuarioId: id, perfil: "ADMIN" as const })

export async function prepararUploadAdminAction(anuncioId: string, quantidade: number) {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  try {
    const r = await container().prepararUpload.executar(ADMIN(admin.id), { anuncioId, quantidade })
    return r.ok ? { ok: true as const, assinaturas: r.valor.assinaturas } : { ok: false as const, mensagem: r.mensagem }
  } catch (erro) {
    console.error("[fotos admin] preparo do upload", erro)
    return { ok: false as const, mensagem: "O envio de fotos está indisponível no momento." }
  }
}

const schemaFotos = z.array(z.object({ url: z.string().url().max(500), publicId: z.string().min(1).max(255) })).max(6)

export async function adicionarFotosAdminAction(anuncioId: string, fotos: NovaFoto[]): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const lidas = schemaFotos.safeParse(fotos)
  if (!lidas.success) return { ok: false, mensagem: "Fotos inválidas." }
  const r = await container().adicionarFotos.executar(ADMIN(admin.id), { anuncioId, fotos: lidas.data })
  if (r.ok) revalidatePath("/", "layout")
  return deResultado(r)
}

export async function reordenarFotosAdminAction(anuncioId: string, ids: string[]): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const r = await container().reordenarFotos.executar(ADMIN(admin.id), { anuncioId, ids: ids.slice(0, 6).map(String) })
  if (r.ok) revalidatePath("/", "layout")
  return deResultado(r)
}

export async function removerFotoAdminAction(anuncioId: string, fotoId: string): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const r = await container().removerFoto.executar(ADMIN(admin.id), { anuncioId, fotoId })
  if (r.ok) revalidatePath("/", "layout")
  return deResultado(r)
}

/** RF-103: manda um e-mail de teste para o próprio administrador e mostra o que o servidor respondeu. */
export async function enviarEmailDeTesteAction(): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const resultado = await container().enviarEmailDeTeste.executar({ nome: admin.nome, email: admin.email })
  return deResultado(resultado, `E-mail de teste enviado para ${admin.email}. Confira a caixa de entrada e o spam.`)
}

// ── Presente de boas-vindas (feature 017: RF-174) ──

export async function ligarPresenteAction(ligado: boolean): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  await container().configuracao.ligarPresente(ligado)
  revalidatePath("/painel/configuracoes")
  return { ok: true, mensagem: ligado ? "Presente de boas-vindas ligado." : "Presente de boas-vindas desligado. Contas confirmadas a partir de agora não ganham os dias." }
}

// ── Convites (feature 015: RF-256, RN-255) ──

export async function ligarConvitesAction(ligado: boolean): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  await container().configuracao.ligarConvites(ligado)
  revalidatePath("/painel/configuracoes")
  return { ok: true, mensagem: ligado ? "Convites ligados." : "Convites desligados. Quem já aceitou um convite continua com o prêmio garantido." }
}

// ── Cadastro sem confirmação: continuar ou desistir (feature 024: RF-240, RF-246) ──

export async function mandarContinuarOuDesistirAction(usuarioId: string): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const resultado = await container().mandarContinuarOuDesistir.executar(usuarioId)
  if (!resultado.ok) return deResultado(resultado, "")
  // O número do lembrete aparece no Painel e no alto do site (RF-245).
  revalidatePath("/", "layout")
  return { ok: true, mensagem: `E-mail mandado. Sem resposta, a conta será apagada em ${formatarDia(resultado.valor.prazo)}.` }
}

// ── Corrigir o e-mail de uma conta (feature 027: RF-280, RN-280) ──

export async function corrigirEmailDoUsuarioAction(usuarioId: string, formData: FormData): Promise<EstadoFormulario> {
  const admin = await autorizar("ADMIN")
  if (!admin) return NAO_AUTORIZADO
  const lido = lerFormulario(z.object({ email: texto }), formData)
  if (!lido.ok) return lido.estado
  const resultado = await container().corrigirEmailPeloAdministrador.executar(usuarioId, lido.dados.email)
  if (!resultado.ok) return deResultado(resultado)
  revalidatePath("/painel", "layout")
  return { ok: true, mensagem: `E-mail corrigido para ${resultado.valor.email}.` }
}
