// INFRAESTRUTURA — COMPOSITION ROOT. Único lugar que escolhe implementações (Art. 2 — D).

import type { Correio, EnderecosDoSite } from "@/application/ports/correio"
import { AutenticarUsuarioUseCase } from "@/application/use-cases/acesso/autenticar-usuario"
import { ConferirRascunhoUseCase } from "@/application/use-cases/anuncios/rascunho"
import {
  ApagarCadastrosSemRespostaUseCase,
  ContinuarOuDesistirUseCase,
  LembreteDeCadastrosUseCase,
  MandarContinuarOuDesistirUseCase,
} from "@/application/use-cases/acesso/cadastro-sem-confirmacao"
import {
  CancelarTrocaDeEmailUseCase,
  ConfirmarEmailUseCase,
  ConfirmarTrocaDeEmailUseCase,
  CorrigirEmailDoCadastroUseCase,
  CriarNovaSenhaUseCase,
  PedirNovaSenhaUseCase,
  PedirTrocaDeEmailUseCase,
  ReenviarCodigoDoCadastroUseCase,
} from "@/application/use-cases/acesso/codigo-por-email"
import { AlterarSenhaUseCase, AtualizarPerfilUseCase, CadastrarAnuncianteUseCase } from "@/application/use-cases/acesso/conta"
import { EncerrarSessaoUseCase, ObterSessaoUseCase } from "@/application/use-cases/acesso/sessao"
import {
  AtualizarCategoriaUseCase,
  AtualizarChamadoUseCase,
  AtualizarConfiguracaoUseCase,
  AtualizarPlanoUseCase,
  CriarCategoriaUseCase,
  EnviarEmailDeTesteUseCase,
  RemoverCategoriaUseCase,
} from "@/application/use-cases/admin/administracao"
import {
  AtivarOuDesativarAnuncioUseCase,
  CriarAnuncioUseCase,
  EditarAnuncioUseCase,
  RemoverAnuncioUseCase,
  RestaurarAnuncioUseCase,
} from "@/application/use-cases/anuncios/gerenciar-anuncios"
import {
  AdicionarFotosUseCase,
  PrepararUploadDeFotosUseCase,
  RemoverFotoUseCase,
  ReordenarFotosUseCase,
} from "@/application/use-cases/anuncios/gerenciar-fotos"
import { AvisarMensagemNovaUseCase, EnviarMensagemUseCase, MarcarMensagensLidasUseCase } from "@/application/use-cases/anuncios/mensagens"
import { RegistrarResultadoUseCase } from "@/application/use-cases/anuncios/resultado"
import { CriarAnuncioDoAdministradorUseCase } from "@/application/use-cases/anuncios/anuncio-do-administrador"
import { CorrigirEmailPeloAdministradorUseCase } from "@/application/use-cases/admin/corrigir-email"
import { ApagarVencidosUseCase, AvisarAntesDeApagarUseCase } from "@/application/use-cases/anuncios/guarda"
import { AvisarVencimentosUseCase } from "@/application/use-cases/anuncios/vencimento"
import { AvisosQueVendemUseCase } from "@/application/use-cases/anuncios/avisos-que-vendem"
import { PrismaAvisosQueVendemRepository } from "./prisma/avisos-que-vendem"
import { RegistrarVisitaUseCase, ResumirVisitasUseCase } from "@/application/use-cases/anuncios/visitas"
import { RegistrarVisitaDoSiteUseCase, ResumoDasVisitasDoSiteUseCase } from "@/application/use-cases/site/visitas-do-site"
import {
  ConfirmarPagamentoUseCase,
  MontarCobrancaPixUseCase,
  ProcessarPagamentoDoGatewayUseCase,
  PublicarCortesiaUseCase,
  SolicitarRenovacaoUseCase,
  VerificarPagamentoUseCase,
} from "@/application/use-cases/pagamentos/pagamentos"
import { DarPresenteDeBoasVindasUseCase, UsarDiasDoBancoUseCase } from "@/application/use-cases/banco/banco-de-dias"
import {
  AceitarConviteUseCase,
  CancelarConviteUseCase,
  ConvidarPeloWhatsAppUseCase,
  ConvidarPorEmailUseCase,
  PremiarConviteUseCase,
  VerConviteUseCase,
} from "@/application/use-cases/convites/convites"
import { MontarEdicaoDaSemanaUseCase } from "@/application/use-cases/publico/edicao-da-semana"
import { AbrirChamadoUseCase, LocalizarCidadeUseCase } from "@/application/use-cases/publico/publico"
import { CorreioDesligado, CorreioNoTerminal, CorreioSmtp, lerConfiguracaoDoCorreio } from "./email/correio-smtp"
import { CatalogoIbge } from "./localidades/catalogo-ibge"
import { MercadoPagoGateway, contaDoMercadoPago } from "./pagamentos/mercado-pago"
import { prisma } from "./prisma/cliente"
import { PrismaClassificadosQuery, PrismaMinhaContaQuery, PrismaPainelQuery } from "./prisma/consultas"
import {
  PrismaAnuncioRepository,
  PrismaAvisosDeVencimentoRepository,
  PrismaCadastroSemConfirmacaoRepository,
  PrismaCategoriaRepository,
  PrismaCodigoPorEmailRepository,
  PrismaFotoRepository,
  PrismaGuardaDosVencidosRepository,
  PrismaMensagemRepository,
  PrismaSessaoRepository,
  PrismaTentativaLoginRepository,
  PrismaUsuarioRepository,
} from "./prisma/repositorios"
import {
  PrismaBancoDeDiasRepository,
  PrismaChamadoRepository,
  PrismaConfiguracaoRepository,
  PrismaConviteRepository,
  PrismaPagamentoRepository,
  PrismaPlanoRepository,
} from "./prisma/repositorios-pagamento"
import { dominioDeProducao } from "./endereco-do-site"
import { DepoisDaResposta } from "./segundo-plano"
import { HmacAnonimizadorDeVisitante, PrismaVisitasDoSiteQuery, PrismaVisitasDoSiteRepository, PrismaVisitasQuery, PrismaVisitasRepository } from "./visitas"
import { BcryptHashDeSenha, CloudinaryFotoStorage, GeradorDeCodigoAleatorio, RelogioDoSistema, TokenDeSessaoAleatorio } from "./servicos"

/** Endereço público para o aviso do gateway (webhook): o domínio do site, mesmo se a Vercel informar outro endereço dele (ADR-30, ADR-31). */
function urlDoSiteNoServidor(): string | null {
  const deProducao = dominioDeProducao(process.env.VERCEL_PROJECT_PRODUCTION_URL)
  if (deProducao) return `https://${deProducao}`
  const configurada = process.env.NEXT_PUBLIC_URL?.trim()
  return configurada && !configurada.includes("localhost") ? configurada.replace(/\/$/, "") : null
}

/** Nome que aparece como remetente dos e-mails do site. */
const NOME_DO_REMETENTE = "Classificados Digitais do Brasil"

function montar() {
  const relogio = new RelogioDoSistema()
  const codigos = new GeradorDeCodigoAleatorio()
  const hash = new BcryptHashDeSenha()
  const tokens = new TokenDeSessaoAleatorio()
  const localidades = new CatalogoIbge()
  const storage = new CloudinaryFotoStorage({
    cloudName: process.env.CLOUDINARY_NAME,
    apiKey: process.env.CLOUDINARY_KEY,
    apiSecret: process.env.CLOUDINARY_SECRET,
    pastaRaiz: process.env.CLOUDINARY_PASTA || "classificadosdigitalbrasil",
  })
  // Feature 006 (ADR-12): sem o token, volta ao Pix estático com confirmação no painel (RF-83).
  const tokenMercadoPago = process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim()
  const site = urlDoSiteNoServidor()
  const gateway = tokenMercadoPago ? new MercadoPagoGateway(tokenMercadoPago) : null
  // Feature 010 (ADR-15 e ADR-16): SMTP informado ou a chave do Resend (RN-106). Sem nenhum dos dois, o aviso por e-mail
  // fica desligado e nada mais muda (RF-104).
  const smtp = lerConfiguracaoDoCorreio(process.env)
  // RN-158: no computador (next dev), sem servidor de e-mail, as cartas vão para o terminal; em produção, nunca.
  const correio: Correio = smtp.ok
    ? new CorreioSmtp(smtp.cfg, NOME_DO_REMETENTE)
    : process.env.NODE_ENV === "development"
      ? new CorreioNoTerminal()
      : new CorreioDesligado()
  const enderecoDoSite = site ?? "http://localhost:3000"

  const usuarios = new PrismaUsuarioRepository(prisma)
  const sessoes = new PrismaSessaoRepository(prisma)
  const tentativas = new PrismaTentativaLoginRepository(prisma)
  const categorias = new PrismaCategoriaRepository(prisma)
  const planos = new PrismaPlanoRepository(prisma)
  const anuncios = new PrismaAnuncioRepository(prisma)
  const fotos = new PrismaFotoRepository(prisma)
  const mensagens = new PrismaMensagemRepository(prisma)
  const pagamentos = new PrismaPagamentoRepository(prisma)
  const configuracao = new PrismaConfiguracaoRepository(prisma)
  const chamados = new PrismaChamadoRepository(prisma)
  const depsDePagamento = { pagamentos, planos, codigos, relogio, gateway }
  // Feature 013 (ADR-18): sem o segredo, só o total de visitas sobe (RN-135).
  const anonimizador = new HmacAnonimizadorDeVisitante(process.env.VISITAS_SEGREDO)

  // Endereços que os e-mails citam (features 010 e 012).
  const enderecos: EnderecosDoSite = {
    mensagensDoAnuncio: (anuncioId) => `${enderecoDoSite}/minha-conta/anuncios/${anuncioId}#titulo-mensagens`,
    mensagensNoPainel: (anuncioId) => `${enderecoDoSite}/painel/anuncios/${anuncioId}#titulo-mensagens`,
    anuncioEmMinhaConta: (anuncioId) => `${enderecoDoSite}/minha-conta/anuncios/${anuncioId}`,
    paginaDoAnuncio: (codigo) => `${enderecoDoSite}/anuncio/${codigo}`,
    contato: () => `${enderecoDoSite}/como-funciona#contato`,
    resultadoDoAnuncio: (anuncioId) => `${enderecoDoSite}/minha-conta/anuncios/${anuncioId}#fechou-negocio`,
    convite: (codigo) => `${enderecoDoSite}/convite/${codigo}`,
    continuarCadastro: (codigo, escolha) => `${enderecoDoSite}/continuar-cadastro/${codigo}?escolha=${escolha}`,
    novoAnuncio: () => `${enderecoDoSite}/minha-conta/anuncios/novo`,
  }
  // Feature 016 (ADR-20): código por e-mail.
  const segundoPlano = new DepoisDaResposta()
  const depsDoCodigo = { codigosPorEmail: new PrismaCodigoPorEmailRepository(prisma), correio, codigos, tokens, relogio }
  const avisarMensagemNova = new AvisarMensagemNovaUseCase(usuarios, mensagens, correio, relogio, enderecos)
  // Feature 017 (ADR-21): banco de dias e presente de boas-vindas.
  const banco = new PrismaBancoDeDiasRepository(prisma)
  // Feature 015 (ADR-22): convites; o prêmio sai quando o anúncio do convidado vai ao ar pela primeira vez.
  const convites = new PrismaConviteRepository(prisma)
  const depsDosConvites = { convites, usuarios, configuracao, codigos, tokens, relogio, enderecos }
  const confirmarPagamento = new ConfirmarPagamentoUseCase(anuncios, pagamentos, relogio, new PremiarConviteUseCase(convites, banco, relogio))
  const presente = new DarPresenteDeBoasVindasUseCase(usuarios, banco, configuracao, relogio)
  const usarDiasDoBanco = new UsarDiasDoBancoUseCase(anuncios, banco, depsDePagamento, confirmarPagamento)
  const publicarCortesia = new PublicarCortesiaUseCase(anuncios, depsDePagamento, confirmarPagamento)
  const processarPagamentoDoGateway = new ProcessarPagamentoDoGatewayUseCase(pagamentos, gateway, confirmarPagamento)
  const guarda = new PrismaGuardaDosVencidosRepository(prisma)
  const cadastrosSemConfirmacao = new PrismaCadastroSemConfirmacaoRepository(prisma)
  const classificados = new PrismaClassificadosQuery(prisma)

  return {
    relogio,
    localidades,
    configuracao,
    pixAutomatico: gateway !== null,
    /** Painel → Configurações (feature 006): situação da ligação com o Mercado Pago. */
    mercadoPago: {
      urlDoAviso: site ? `${site}/api/pagamentos/mercadopago` : null,
      temSegredoDoAviso: Boolean(process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim()),
      conta: tokenMercadoPago ? () => contaDoMercadoPago(tokenMercadoPago) : null,
    },
    /** Painel → Configurações (feature 010): situação do aviso por e-mail. A senha nunca sai daqui. */
    correio: {
      ligado: correio.ligado,
      faltam: smtp.ok ? [] : smtp.faltam,
      servidor: smtp.ok ? `${smtp.cfg.host}:${smtp.cfg.porta}` : null,
      remetente: smtp.ok ? `${NOME_DO_REMETENTE} <${smtp.cfg.remetente}>` : null,
      conferir: () => correio.conferir(),
    },

    autenticar: new AutenticarUsuarioUseCase(usuarios, sessoes, tentativas, hash, tokens, relogio),
    obterSessao: new ObterSessaoUseCase(sessoes, tokens, relogio),
    encerrarSessao: new EncerrarSessaoUseCase(sessoes, tokens),
    cadastrarAnunciante: new CadastrarAnuncianteUseCase(usuarios, sessoes, hash, tokens, localidades, relogio, depsDoCodigo, new AceitarConviteUseCase(depsDosConvites)),
    convidarPorEmail: new ConvidarPorEmailUseCase(depsDosConvites, correio),
    convidarPeloWhatsApp: new ConvidarPeloWhatsAppUseCase(depsDosConvites),
    verConvite: new VerConviteUseCase(depsDosConvites),
    cancelarConvite: new CancelarConviteUseCase(depsDosConvites),
    atualizarPerfil: new AtualizarPerfilUseCase(usuarios, localidades),
    alterarSenha: new AlterarSenhaUseCase(usuarios, sessoes, hash, tokens),
    confirmarEmail: new ConfirmarEmailUseCase(usuarios, depsDoCodigo, presente),
    reenviarCodigoDoCadastro: new ReenviarCodigoDoCadastroUseCase(usuarios, depsDoCodigo),
    corrigirEmailDoCadastro: new CorrigirEmailDoCadastroUseCase(usuarios, depsDoCodigo, cadastrosSemConfirmacao),
    // Feature 024 (ADR-25): cadastro sem confirmação, continuar ou desistir, com o lembrete do administrador.
    mandarContinuarOuDesistir: new MandarContinuarOuDesistirUseCase(cadastrosSemConfirmacao, correio, tokens, relogio, enderecos),
    // Feature 027 (RF-280): o administrador corrige o e-mail gravado errado.
    corrigirEmailPeloAdministrador: new CorrigirEmailPeloAdministradorUseCase(usuarios, depsDoCodigo.codigosPorEmail, relogio, cadastrosSemConfirmacao),
    lembreteDeCadastros: new LembreteDeCadastrosUseCase(cadastrosSemConfirmacao, relogio),
    continuarOuDesistir: new ContinuarOuDesistirUseCase(cadastrosSemConfirmacao, usuarios, tokens, relogio, presente),
    apagarCadastrosSemResposta: new ApagarCadastrosSemRespostaUseCase(cadastrosSemConfirmacao, relogio),
    pedirNovaSenha: new PedirNovaSenhaUseCase(usuarios, depsDoCodigo, segundoPlano),
    criarNovaSenha: new CriarNovaSenhaUseCase(usuarios, sessoes, hash, depsDoCodigo, presente),
    pedirTrocaDeEmail: new PedirTrocaDeEmailUseCase(usuarios, depsDoCodigo),
    confirmarTrocaDeEmail: new ConfirmarTrocaDeEmailUseCase(usuarios, depsDoCodigo, segundoPlano, enderecos),
    cancelarTrocaDeEmail: new CancelarTrocaDeEmailUseCase(depsDoCodigo),

    criarAnuncio: new CriarAnuncioUseCase(anuncios, categorias, localidades, codigos, depsDePagamento, { repositorio: banco, usar: usarDiasDoBanco }),
    // Feature 032 (RN-330): o anúncio escrito antes da conta, conferido sem gravar.
    conferirRascunho: new ConferirRascunhoUseCase(categorias, localidades, planos),
    usarDiasDoBanco,
    editarAnuncio: new EditarAnuncioUseCase(anuncios, categorias, localidades, relogio),
    removerAnuncio: new RemoverAnuncioUseCase(anuncios, pagamentos, gateway),
    restaurarAnuncio: new RestaurarAnuncioUseCase(anuncios),
    ativarOuDesativar: new AtivarOuDesativarAnuncioUseCase(anuncios, relogio),
    // Feature 021: "Fechou negócio?".
    registrarResultado: new RegistrarResultadoUseCase(anuncios, relogio),
    registrarVisita: new RegistrarVisitaUseCase(anuncios, new PrismaVisitasRepository(prisma), anonimizador, relogio),
    resumirVisitas: new ResumirVisitasUseCase(new PrismaVisitasQuery(prisma), anonimizador, relogio),
    // Feature 033 (RF-340 a RF-343): as visitas do site inteiro, para o Resumo do Painel.
    registrarVisitaDoSite: new RegistrarVisitaDoSiteUseCase(new PrismaVisitasDoSiteRepository(prisma), anonimizador, relogio),
    resumoDasVisitasDoSite: new ResumoDasVisitasDoSiteUseCase(new PrismaVisitasDoSiteQuery(prisma), anonimizador, relogio),

    prepararUpload: new PrepararUploadDeFotosUseCase(anuncios, fotos, storage, planos),
    adicionarFotos: new AdicionarFotosUseCase(anuncios, fotos, storage, planos),
    reordenarFotos: new ReordenarFotosUseCase(anuncios, fotos),
    removerFoto: new RemoverFotoUseCase(anuncios, fotos, storage),

    enviarMensagem: new EnviarMensagemUseCase(anuncios, mensagens, relogio, avisarMensagemNova, segundoPlano),
    marcarMensagensLidas: new MarcarMensagensLidasUseCase(anuncios, mensagens),

    solicitarRenovacao: new SolicitarRenovacaoUseCase(anuncios, depsDePagamento),
    confirmarPagamento,
    processarPagamentoDoGateway,
    verificarPagamento: new VerificarPagamentoUseCase(anuncios, pagamentos, processarPagamentoDoGateway),
    publicarCortesia,
    // Feature 025 (RF-260): o anúncio do administrador, de graça e sem prazo.
    criarAnuncioDoAdministrador: new CriarAnuncioDoAdministradorUseCase(anuncios, categorias, localidades, codigos, planos, publicarCortesia),
    montarCobrancaPix: new MontarCobrancaPixUseCase(configuracao),

    abrirChamado: new AbrirChamadoUseCase(chamados, codigos, relogio),
    localizarCidade: new LocalizarCidadeUseCase(localidades),

    criarCategoria: new CriarCategoriaUseCase(categorias),
    atualizarCategoria: new AtualizarCategoriaUseCase(categorias),
    removerCategoria: new RemoverCategoriaUseCase(categorias),
    atualizarPlano: new AtualizarPlanoUseCase(planos),
    atualizarConfiguracao: new AtualizarConfiguracaoUseCase(configuracao),
    atualizarChamado: new AtualizarChamadoUseCase(chamados, relogio),
    enviarEmailDeTeste: new EnviarEmailDeTesteUseCase(correio),
    // Feature 012 (ADR-17): rodada diária chamada pelo agendador da Vercel.
    avisarVencimentos: new AvisarVencimentosUseCase(new PrismaAvisosDeVencimentoRepository(prisma), correio, relogio, enderecos),
    // Feature 034 (RF-354): falta o Pix, anúncio parado e conta sem anúncio, na mesma rodada diária.
    avisosQueVendem: new AvisosQueVendemUseCase(new PrismaAvisosQueVendemRepository(prisma), correio, relogio, enderecos),
    // Feature 018 (ADR-24): a rodada dos vencidos apaga mensagens aos 90 dias e anúncios aos 180, e avisa 7 dias antes.
    apagarVencidos: new ApagarVencidosUseCase(guarda, pagamentos, gateway, storage, relogio),
    avisarAntesDeApagar: new AvisarAntesDeApagarUseCase(guarda, correio, relogio, enderecos),

    classificados,
    // Feature 028 (RF-292): a Edição da semana, montada na hora com o que está no ar.
    montarEdicaoDaSemana: new MontarEdicaoDaSemanaUseCase(classificados, relogio),
    minhaConta: new PrismaMinhaContaQuery(prisma),
    painel: new PrismaPainelQuery(prisma),
  }
}

export type Container = ReturnType<typeof montar>

const global_ = globalThis as typeof globalThis & { containerClassificados?: Container }

export function container(): Container {
  global_.containerClassificados ??= montar()
  return global_.containerClassificados
}
