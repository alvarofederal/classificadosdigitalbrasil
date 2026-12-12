// DOMÍNIO — avisos que vendem: falta o Pix, anúncio parado e conta sem anúncio (feature 034: RF-350 a RF-352, RN-350 a RN-352, RN-355, RN-356).

import { type Carta, NOME_DO_JORNAL, primeiroNome } from "../shared/carta"
import { DIAS_DO_NUNCA_PUBLICADO } from "./guarda"

const HORA = 3_600_000
const DIA = 24 * HORA
const NUMERO = new Intl.NumberFormat("pt-BR")
const contar = (n: number, um: string, varios: string) => `${NUMERO.format(n)} ${n === 1 ? um : varios}`

/** RN-350: o lembrete do Pix sai depois de 6 horas e não passa de 7 dias depois de criado. */
export const ESPERA_DO_AVISO_DO_PIX_MS = 6 * HORA
export const LIMITE_DO_AVISO_DO_PIX_MS = 7 * DIA

/** RF-351: no ar há 5 dias ou mais, sem mensagem nos últimos 5 dias. */
export const DIAS_PARA_ANUNCIO_PARADO = 5
/** RN-351: com menos de 36 horas para o fim, quem avisa é o aviso de vencimento. */
export const FOLGA_ANTES_DO_FIM_MS = 36 * HORA

/** RN-352: a conta confirmada entre 1 e 14 dias atrás. */
export const ESPERA_DO_AVISO_SEM_ANUNCIO_MS = 1 * DIA
export const LIMITE_DO_AVISO_SEM_ANUNCIO_MS = 14 * DIA

/** RN-355 */
export const AVISOS_QUE_VENDEM_POR_RODADA = 100

/** RN-356: igual nos três avisos. */
const SO_PELO_SITE = "O pagamento é sempre pelo site, em Minha conta. O Classificados não pede Pix por mensagem, e-mail ou telefone."

export function janelaDoAvisoDoPix(agora: Date): { criadoDesde: Date; criadoAte: Date } {
  return { criadoDesde: new Date(agora.getTime() - LIMITE_DO_AVISO_DO_PIX_MS), criadoAte: new Date(agora.getTime() - ESPERA_DO_AVISO_DO_PIX_MS) }
}

export function janelaDoAnuncioParado(agora: Date): { publicadoAte: Date; semMensagemDesde: Date; expiraDepoisDe: Date } {
  const cincoDias = DIAS_PARA_ANUNCIO_PARADO * DIA
  return {
    publicadoAte: new Date(agora.getTime() - cincoDias),
    semMensagemDesde: new Date(agora.getTime() - cincoDias),
    expiraDepoisDe: new Date(agora.getTime() + FOLGA_ANTES_DO_FIM_MS),
  }
}

export function janelaDaContaSemAnuncio(agora: Date): { confirmadaDesde: Date; confirmadaAte: Date } {
  return {
    confirmadaDesde: new Date(agora.getTime() - LIMITE_DO_AVISO_SEM_ANUNCIO_MS),
    confirmadaAte: new Date(agora.getTime() - ESPERA_DO_AVISO_SEM_ANUNCIO_MS),
  }
}

/** RF-350 */
export function montarAvisoDePixPendente(dados: { dono: { nome: string }; anuncio: { titulo: string; codigo: string }; linkDoAnuncio: string }): Carta {
  const { anuncio } = dados
  return {
    assunto: `Seu anúncio "${anuncio.titulo}" está pronto: falta o Pix`,
    saudacao: `Olá, ${primeiroNome(dados.dono.nome)}.`,
    paragrafos: [
      `Seu anúncio "${anuncio.titulo}" (código ${anuncio.codigo}) está salvo, mas ainda não entrou no caderno: falta pagar o Pix.`,
      "Assim que o Pix for pago, ele entra no ar sozinho. Se o Pix venceu, escolha o plano de novo na tela do anúncio para gerar outro. Se você tem dias no seu banco, dá para usá-los ali mesmo, sem pagar.",
    ],
    citacao: null,
    linhas: [],
    botao: { rotulo: "Pagar e publicar", url: dados.linkDoAnuncio },
    observacoes: [
      `Se desistiu, não precisa fazer nada: o anúncio que não vai ao caderno fica guardado por ${DIAS_DO_NUNCA_PUBLICADO} dias e depois é apagado.`,
      SO_PELO_SITE,
    ],
    rodape: `Você recebeu este aviso porque criou um anúncio no ${NOME_DO_JORNAL} e ele ainda não foi pago.`,
    responderPara: null,
  }
}

export interface DadosDoAnuncioParado {
  dono: { nome: string }
  anuncio: { titulo: string; codigo: string; visualizacoes: number; diasNoAr: number; temFotos: boolean }
  linkDoAnuncio: string
  linkDaPagina: string
}

/** RF-351: as visitas e o que costuma ajudar; "pôr fotos" só para o plano sem foto. */
export function montarAvisoDeAnuncioParado(dados: DadosDoAnuncioParado): Carta {
  const { anuncio } = dados
  const visitas = anuncio.visualizacoes > 0 ? ` e teve ${contar(anuncio.visualizacoes, "visita", "visitas")}` : ""
  const dicas = [
    "Baixar o preço: com o anúncio no ar, o preço antigo aparece riscado ao lado do novo, mostrando que baixou.",
    ...(anuncio.temFotos ? [] : ["Pôr fotos: no plano Com foto, quem procura vê o produto antes de escrever."]),
    "Divulgar: na tela do anúncio há imagem pronta para o status e para os grupos, link curto e cartaz com QR Code.",
  ]
  return {
    assunto: `Seu anúncio "${anuncio.titulo}" ainda não recebeu mensagens`,
    saudacao: `Olá, ${primeiroNome(dados.dono.nome)}.`,
    paragrafos: [
      `Seu anúncio "${anuncio.titulo}" (código ${anuncio.codigo}) está no caderno há ${contar(anuncio.diasNoAr, "dia", "dias")}${visitas}, mas não recebeu mensagem nos últimos ${DIAS_PARA_ANUNCIO_PARADO} dias.`,
      "O que costuma ajudar:",
      ...dicas,
    ],
    citacao: null,
    linhas: [{ rotulo: "Página do anúncio", valor: dados.linkDaPagina, link: dados.linkDaPagina }],
    botao: { rotulo: "Abrir meu anúncio", url: dados.linkDoAnuncio },
    observacoes: ['Se já vendeu, conte pra gente em "Fechou negócio?", na tela do anúncio.', SO_PELO_SITE],
    rodape: `Você recebeu este aviso porque tem um anúncio no ar no ${NOME_DO_JORNAL}.`,
    responderPara: null,
  }
}

/** RF-352: com dias no banco, o e-mail diz quantos e que o anúncio vai ao ar sem pagar. */
export function montarAvisoDeContaSemAnuncio(dados: { dono: { nome: string }; banco: { simples: number; fotos: number }; linkDoNovoAnuncio: string }): Carta {
  const partes = [
    ...(dados.banco.simples > 0 ? [contar(dados.banco.simples, "dia sem foto", "dias sem foto")] : []),
    ...(dados.banco.fotos > 0 ? [contar(dados.banco.fotos, "dia com foto", "dias com foto")] : []),
  ]
  const comDias = partes.length > 0
  return {
    assunto: comDias ? "Seu anúncio pode ir ao ar sem pagar" : "Sua conta está pronta: falta o anúncio",
    saudacao: `Olá, ${primeiroNome(dados.dono.nome)}.`,
    paragrafos: [
      `Sua conta no ${NOME_DO_JORNAL} está pronta, mas você ainda não publicou nenhum anúncio.`,
      ...(comDias ? [`Você tem ${partes.join(" e ")} no seu banco: o anúncio vai ao ar sem pagar nada.`] : []),
      "Escreva o anúncio e veja na hora como ele sai no caderno da sua cidade. Leva poucos minutos.",
    ],
    citacao: null,
    linhas: [],
    botao: { rotulo: "Escrever meu anúncio", url: dados.linkDoNovoAnuncio },
    observacoes: [SO_PELO_SITE],
    rodape: `Você recebeu este aviso porque criou uma conta no ${NOME_DO_JORNAL}.`,
    responderPara: null,
  }
}

/** Dias inteiros entre a publicação e agora, no mínimo 1. */
export function diasNoAr(publicadoEm: Date, agora: Date): number {
  return Math.max(1, Math.floor((agora.getTime() - publicadoEm.getTime()) / DIA))
}
